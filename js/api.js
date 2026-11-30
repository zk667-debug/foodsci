/* ============================================================
 * 食智星 · 数据访问层 (js/api.js)
 * ------------------------------------------------------------
 * 默认使用内置示例知识库（本地模拟），无需后端即可运行。
 * 如需接入真实模型服务，把 config.endpoint 改成你的接口地址：
 *   POST {endpoint}
 *   body: { mode: "analyze" | "chat", food: {...}, question: "..." }
 *   analyze 返回 { summary, insights, nutrition, tips, confidence }
 *   chat    返回 { answer }
 * 请求失败时会自动回退到本地示例数据。
 * ============================================================ */
(function (global) {
  'use strict';

  var config = {
    endpoint: '',        // 例：'https://your-domain.com/api/food-analysis'
    timeout: 8000,
    mockDelay: 620,      // 模拟思考耗时（毫秒）
    useMockWhenOffline: true
  };

  function delay(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  function nowText() {
    var d = new Date();
    function pad(n) { return String(n).padStart(2, '0'); }
    return pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
  }

  /* ---------- 问题意图识别 ---------- */
  var INTENTS = [
    { key: 'texture', words: ['口感', '质地', '风味', '嫩', '脆', '软', '弹性', '嚼'], label: '口感与质地' },
    { key: 'nutrition', words: ['营养', '蛋白', '脂肪', '糖', '热量', '维生素', '矿物质', '成分'], label: '营养与成分' },
    { key: 'process', words: ['加工', '加热', '烹饪', '烘焙', '杀菌', '冷冻', '保鲜', '工艺'], label: '加工与工艺' },
    { key: 'quality', words: ['品质', '鉴别', '新鲜', '变质', '安全', '检验', '等级'], label: '品质与鉴别' },
    { key: 'structure', words: ['结构', '分层', '微观', '细胞', '组织', '组成'], label: '结构组成' }
  ];

  function detectIntent(question) {
    var q = String(question || '');
    for (var i = 0; i < INTENTS.length; i++) {
      for (var j = 0; j < INTENTS[i].words.length; j++) {
        if (q.indexOf(INTENTS[i].words[j]) > -1) return INTENTS[i];
      }
    }
    return null;
  }

  /* ---------- 本地：生成解析报告 ---------- */
  function buildLocalReport(food, question) {
    var intent = detectIntent(question);
    var analysis = food.analysis || {};
    var summary = analysis.summary || ('「' + food.name + '」由 ' + food.layers.map(function (l) { return l.name; }).join('、') + ' 构成，各层在质地与风味形成中承担不同作用。');

    var focus = '';
    if (intent && analysis.intents && analysis.intents[intent.key]) {
      focus = analysis.intents[intent.key];
    } else if (intent) {
      focus = '围绕「' + intent.label + '」：' + food.layers[0].name + '与' + (food.layers[1] ? food.layers[1].name : '内部组织') + '的相互作用，是理解「' + food.name + '」表现的关键。';
    }

    var insights = (analysis.insights || []).slice();
    if (intent) insights.sort(function (a, b) {
      return (String(b.text).indexOf(intent.label) > -1 ? 1 : 0) - (String(a.text).indexOf(intent.label) > -1 ? 1 : 0);
    });

    return {
      summary: summary,
      focus: focus,
      insights: insights,
      nutrition: (analysis.nutrition || []).slice(),
      tips: (analysis.tips || []).slice(),
      confidence: analysis.confidence || 0.94,
      generatedAt: nowText(),
      source: 'local',
      intent: intent ? intent.label : '综合解析'
    };
  }

  /* ---------- 本地：追问回答 ---------- */
  function buildLocalAnswer(food, question, history) {
    var q = String(question || '').trim();
    var qa = food.qa || [];
    var best = null;
    var bestScore = 0;

    qa.forEach(function (item) {
      var score = 0;
      item.keys.forEach(function (key) { if (q.indexOf(key) > -1) score += 1; });
      if (score > bestScore) { bestScore = score; best = item; }
    });

    var intent = detectIntent(q);
    if (best && bestScore > 0) return best.answer;

    var layerNames = food.layers.map(function (l) { return l.name; }).join('、');
    var prefix = intent ? '从「' + intent.label + '」角度看，' : '';
    return prefix + '「' + food.name + '」的关键在于 ' + layerNames +
      ' 的组合关系。' + (food.analysis && food.analysis.summary ? food.analysis.summary : '') +
      '\n\n如果你想深入了解某一层，可以问我「' + (food.suggestions && food.suggestions[0] ? food.suggestions[0] : '这种结构如何影响口感？') + '」。';
  }

  /* ---------- 远程请求（可选） ---------- */
  function postJSON(payload) {
    if (!config.endpoint) return Promise.reject(new Error('NO_ENDPOINT'));
    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, config.timeout) : null;

    return fetch(config.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller ? controller.signal : undefined
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    }).finally(function () { if (timer) clearTimeout(timer); });
  }

  function fallback(error, localResult) {
    if (!config.useMockWhenOffline) return Promise.reject(error);
    return delay(config.mockDelay).then(function () { return localResult; });
  }

  /* ---------- 对外 API ---------- */
  var api = {
    config: config,

    /** 生成结构解析报告 */
    analyze: function (food, question) {
      if (!food) return Promise.reject(new Error('缺少食品样本'));
      var local = buildLocalReport(food, question);
      if (!config.endpoint) return delay(config.mockDelay).then(function () { return local; });
      return postJSON({ mode: 'analyze', food: food, question: question || '' })
        .then(function (data) {
          return Object.assign({}, local, data, {
            generatedAt: nowText(),
            source: 'remote',
            intent: data.intent || local.intent
          });
        })
        .catch(function (err) { return fallback(err, local); });
    },

    /** 针对当前食品继续追问 */
    ask: function (food, question, history) {
      if (!food) return Promise.reject(new Error('请先选择食品样本'));
      if (!String(question || '').trim()) return Promise.reject(new Error('问题不能为空'));
      var local = { answer: buildLocalAnswer(food, question, history || []), source: 'local' };
      if (!config.endpoint) return delay(Math.round(config.mockDelay * 0.8)).then(function () { return local; });
      return postJSON({ mode: 'chat', food: food, question: question, history: history || [] })
        .then(function (data) { return { answer: data.answer || local.answer, source: 'remote' }; })
        .catch(function (err) { return fallback(err, local); });
    }
  };

  global.FoodAI = api;
})(window);
