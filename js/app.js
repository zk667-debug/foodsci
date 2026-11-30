/* ============================================================
 * 食智星 · 交互主逻辑 (js/app.js)
 * 依赖：js/api.js 暴露的 window.FoodAI
 * ============================================================ */
(function () {
  'use strict';

  /* ---------------- SVG 小工具 ---------------- */
  function leader(x1, y1, x2, y2, text, anchor) {
    var a = anchor || 'start';
    var offset = a === 'end' ? -6 : 6;
    return '<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke="#9db2ac" stroke-width="1.2" stroke-dasharray="3 3" fill="none"/>' +
      '<circle cx="' + x1 + '" cy="' + y1 + '" r="2.6" fill="#0f766e"/>' +
      '<text x="' + (x2 + offset) + '" y="' + (y2 + 4) + '" font-size="12" font-weight="600" fill="#31524b" text-anchor="' + a + '">' + text + '</text>';
  }

  function frame(inner, bg) {
    return '<svg viewBox="0 0 480 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="食品结构示意图">' +
      '<rect width="480" height="320" rx="16" fill="' + (bg || '#f7faf9') + '"/>' + inner + '</svg>';
  }

  function dots(count, cx, cy, maxR, color, step) {
    var out = '';
    for (var i = 0; i < count; i++) {
      var angle = i * 2.39996;
      var radius = Math.sqrt((i + 1) / count) * maxR;
      var x = cx + Math.cos(angle) * radius * 1.35;
      var y = cy + Math.sin(angle) * radius * 0.95;
      var r = step + ((i * 7) % 4);
      out += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r + '" fill="' + color + '"/>';
    }
    return out;
  }

  /* ---------------- 食品样本数据 ---------------- */
  var FOODS = [
    {
      id: 'apple',
      name: '苹果果实横切',
      category: '果蔬',
      subtitle: '蔷薇科仁果类 · 横切面',
      description: '典型的仁果结构：外层保护组织、厚实果肉与中央种子室共同决定其脆度与风味释放。',
      tags: ['水果', '果皮', '种子'],
      layers: [
        { name: '果皮与蜡质层', detail: '最外层保护组织，含角质与蜡质，减少水分流失并影响光泽。', color: '#dc3b48' },
        { name: '果肉（花托组织）', detail: '由薄壁细胞构成，细胞膨压与胞间隙比例决定脆嫩多汁的口感。', color: '#f8d9b5' },
        { name: '果核与维管束', detail: '维管束从果柄向种子输送养分，形成放射状纹路。', color: '#e6b98d' },
        { name: '种子', detail: '含胚与子叶，外层种皮富含单宁，需避免破碎混入果肉。', color: '#7c4a2d' }
      ],
      svg: function (u) {
        return frame(
          '<defs><radialGradient id="ap' + u + '" cx="42%" cy="32%" r="72%">' +
          '<stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#f8d5ad"/></radialGradient></defs>' +
          '<ellipse cx="212" cy="164" rx="108" ry="96" fill="#ce3340"/>' +
          '<ellipse cx="212" cy="164" rx="98" ry="86" fill="url(#ap' + u + ')"/>' +
          '<path d="M212 80 C232 112 232 216 212 248 C192 216 192 112 212 80Z" fill="#f0c79f" stroke="#d9a97f" stroke-width="2"/>' +
          '<ellipse cx="212" cy="164" rx="13" ry="34" fill="#f9eddc"/>' +
          '<path d="M204 132 Q192 150 204 170 Q216 150 204 132Z M220 132 Q232 150 220 170 Q208 150 220 132Z" fill="#7c4a2d"/>' +
          '<path d="M212 78 Q222 58 238 52" stroke="#6b4423" stroke-width="6" fill="none" stroke-linecap="round"/>' +
          '<path d="M230 60 Q252 38 270 52 Q252 74 230 60Z" fill="#4d9a5b"/>' +
          '<path d="M145 105 Q175 135 160 180 M280 108 Q255 140 270 180" stroke="#e8bd91" stroke-width="2" fill="none" opacity=".8"/>' +
          leader(310, 102, 362, 76, '果皮') +
          leader(278, 158, 362, 146, '果肉') +
          leader(212, 214, 358, 224, '果核 / 种子') +
          leader(172, 128, 88, 92, '维管束', 'end'),
          '#fff5f3'
        );
      },
      analysis: {
        summary: '苹果可食部分主要由高度膨大的花托薄壁组织构成。细胞尺寸、胞间隙比例与果胶状态共同决定脆度；果皮的蜡质层则是采后保鲜的第一道屏障。',
        intents: {
          texture: '脆感来自细胞膨压与胞间连丝的断裂方式；采后失水会使膨压下降，果肉由脆转绵。',
          nutrition: '果肉以水分和可溶性糖为主，果胶与膳食纤维集中在细胞壁；种子不宜食用。',
          process: '切分后多酚氧化酶与酚类底物接触导致褐变，可通过低温、隔氧或护色处理延缓。',
          quality: '观察果皮完整度、果柄干枯程度与果肉弹性，可快速判断新鲜度。',
          structure: '由外向内依次为角质蜡质层、表皮、果肉薄壁组织、维管束环与种子室。'
        },
        insights: [
          { title: '细胞膨压决定脆度：', text: '果肉细胞含水量高、排列紧密时咬合声与断裂感更明显。' },
          { title: '胞间隙影响多汁感：', text: '胞间隙较大时汁液更易释放，但过大易产生绵软、空心质地。' },
          { title: '果皮是天然包装：', text: '角质与蜡质层降低蒸腾速率，破损处易出现失水褐斑。' }
        ],
        nutrition: [
          { label: '水分', value: '约 86%', pct: 86 },
          { label: '膳食纤维', value: '约 2.4%', pct: 34 },
          { label: '可溶性糖', value: '约 10%', pct: 58 },
          { label: '有机酸', value: '约 0.5%', pct: 22 }
        ],
        tips: ['鲜切产品建议 4°C 冷藏并控制氧浓度，以抑制褐变与微生物生长。', '品种选择上，高硬度、低呼吸强度的品种更适合长期贮藏。'],
        confidence: 0.95,
        qa: [
          { keys: ['脆', '口感', '质地'], answer: '苹果的脆感主要来自果肉薄壁细胞的高膨压与细胞壁的脆性断裂。细胞含水充足、果胶甲酯化程度较高时，咬合时细胞整齐破裂，口感更脆；失水或呼吸消耗后膨压下降，就会转向绵软。' },
          { keys: ['褐变', '氧化', '切', '保鲜'], answer: '切分后细胞破裂，多酚氧化酶（PPO）与酚类底物、氧气接触生成醌类褐色物质。常用控制手段包括低温、降低氧浓度、使用柠檬酸或抗坏血酸护色。' },
          { keys: ['种子', '能不能吃', '有毒'], answer: '苹果种子含苦杏仁苷，水解后可产生微量氢氰酸。偶尔误食一两粒通常风险很低，但不建议咀嚼或大量食用，加工时也应避免破碎混入产品。' }
        ],
        suggestions: ['为什么苹果切开后会褐变？', '什么样的细胞结构带来脆感？', '苹果如何长期保鲜？']
      }
    },

    {
      id: 'wheat',
      name: '小麦籽粒结构',
      category: '谷物烘焙',
      subtitle: '禾本科颖果 · 纵切面',
      description: '麸皮、糊粉层、胚乳与胚芽的分层结构，决定了碾磨出粉率与烘焙品质。',
      tags: ['谷物', '胚乳', '麸皮', '面粉'],
      layers: [
        { name: '麸皮（果皮与种皮）', detail: '富含纤维素与矿物质，保护籽粒，碾磨时与胚乳分离。', color: '#b97b40' },
        { name: '糊粉层', detail: '富含蛋白质、B 族维生素与矿质元素，是营养密度最高的一层。', color: '#d4ad55' },
        { name: '胚乳', detail: '淀粉与面筋蛋白的储库，占籽粒大部分体积，是面粉主要来源。', color: '#f6e3b8' },
        { name: '胚芽', detail: '含油脂、维生素 E 与活性酶，碾磨时易带入并影响货架期。', color: '#a87634' }
      ],
      svg: function (u) {
        var grain = 'M240 34 C302 50 328 124 306 214 C295 270 256 298 240 298 C224 298 185 270 174 214 C152 124 178 50 240 34Z';
        return frame(
          '<defs><linearGradient id="wh' + u + '" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#fff4d9"/><stop offset="1" stop-color="#efd39a"/></linearGradient></defs>' +
          '<path d="' + grain + '" fill="#b97b40" stroke="#96602f" stroke-width="3"/>' +
          '<path d="' + grain + '" transform="translate(240 170) scale(.90) translate(-240 -170)" fill="url(#wh' + u + ')" stroke="#d9ad5a" stroke-width="5"/>' +
          '<path d="' + grain + '" transform="translate(240 170) scale(.83) translate(-240 -170)" fill="none" stroke="#c79a4b" stroke-width="2" opacity=".9"/>' +
          '<path d="M240 62 C228 118 228 210 240 262" stroke="#c69a58" stroke-width="3" fill="none"/>' +
          '<ellipse cx="240" cy="252" rx="29" ry="35" fill="#b68037" stroke="#96602f" stroke-width="2"/>' +
          dots(70, 240, 150, 78, '#e9c887', 2) +
          leader(178, 96, 84, 78, '麸皮', 'end') +
          leader(190, 136, 72, 142, '糊粉层', 'end') +
          leader(278, 168, 368, 148, '胚乳') +
          leader(240, 268, 352, 270, '胚芽'),
          '#fdf8ef'
        );
      },
      analysis: {
        summary: '小麦籽粒是典型的颖果：外层麸皮保护内部，糊粉层富集微量营养素，胚乳以淀粉和面筋蛋白为主，胚芽则提供脂质与活性酶。碾磨本质上是按硬度差逐层剥离的过程。',
        intents: {
          texture: '面筋蛋白（麦谷蛋白与醇溶蛋白）吸水后形成网络，是面包弹性的来源；胚乳淀粉糊化提供骨架。',
          nutrition: '糊粉层集中了 B 族维生素、铁、镁与膳食纤维，精白粉会损失大部分这类营养。',
          process: '碾磨时胚芽因含油易酸败，通常被分离；全麦粉保留胚芽则货架期更短。',
          quality: '观察籽粒饱满度、容重与胚乳玻璃质比例，可判断制粉品质。',
          structure: '由外向内：果皮/种皮 → 糊粉层 → 胚乳 → 胚芽，胚乳占籽粒干重约 80%。'
        },
        insights: [
          { title: '分层决定加工路径：', text: '麸皮与胚乳结合处的结合力影响出粉率与灰分含量。' },
          { title: '糊粉层是营养宝库：', text: '它只占籽粒一小部分，却贡献了大量维生素与矿物质。' },
          { title: '胚乳是面筋来源：', text: '面筋蛋白在加水揉制后形成连续网络，包裹发酵气体。' }
        ],
        nutrition: [
          { label: '淀粉', value: '约 70%', pct: 92 },
          { label: '蛋白质', value: '约 12%', pct: 46 },
          { label: '膳食纤维', value: '约 11%', pct: 55 },
          { label: '脂肪', value: '约 2%', pct: 18 }
        ],
        tips: ['全麦制品建议冷藏并尽快食用，以减少胚芽油脂氧化带来的哈喇味。', '高筋粉更适合需要强面筋网络的面包，低筋粉适用于酥性糕点。'],
        confidence: 0.96,
        qa: [
          { keys: ['面筋', '弹性', '面包', '烘焙'], answer: '胚乳中的麦谷蛋白提供弹性、醇溶蛋白提供延展性。加水后二者通过二硫键交联形成面筋网络，发酵产生的 CO₂ 被网络包裹，形成面包的多孔结构。' },
          { keys: ['全麦', '营养', '精白'], answer: '精白粉主要保留胚乳，损失了糊粉层的 B 族维生素、矿物质和麸皮纤维。全麦粉营养更完整，但因胚芽含油较多，贮藏稳定性较差。' },
          { keys: ['出粉率', '碾磨', '加工'], answer: '出粉率越高，带入的麸皮与糊粉层越多，面粉灰分和颜色都会上升。生产中常按灰分含量来控制碾磨精度。' }
        ],
        suggestions: ['面筋蛋白如何形成面包结构？', '全麦粉和精白粉差别在哪？', '为什么胚芽会影响货架期？']
      }
    },

    {
      id: 'bread',
      name: '面包气孔结构',
      category: '谷物烘焙',
      subtitle: '发酵烘焙制品 · 横切',
      description: '面筋网络包裹气体形成的多孔体系，孔径与壁厚度直接关联柔软度与咬感。',
      tags: ['烘焙', '气孔', '面筋'],
      layers: [
        { name: '表皮', detail: '高温下美拉德反应与焦糖化形成硬脆外壳与褐色外观。', color: '#a76932' },
        { name: '气孔壁', detail: '面筋蛋白与淀粉构成的连续相，决定面包弹性与持气性。', color: '#e6c08a' },
        { name: '气孔（蜂窝）', detail: '发酵 CO₂ 与水蒸气形成的空腔，大小分布影响口感均匀度。', color: '#fff6e4' }
      ],
      svg: function (u) {
        var cells = '';
        for (var i = 0; i < 52; i++) {
          var x = 92 + ((i * 71) % 296);
          var y = 80 + ((i * 47) % 164);
          var r = 5 + ((i * 13) % 12);
          cells += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff7e6" stroke="#e3bd8a" stroke-width="1.3" opacity=".96"/>';
        }
        var web = '';
        for (var k = 0; k < 7; k++) {
          web += '<path d="M88 ' + (92 + k * 21) + ' Q180 ' + (62 + k * 24) + ' 268 ' + (104 + k * 18) + ' T400 ' + (92 + k * 20) + '" stroke="#dcb17c" stroke-width="2" fill="none" opacity=".5"/>';
        }
        return frame(
          '<rect x="58" y="38" width="364" height="244" rx="64" fill="#a86a34"/>' +
          '<rect x="72" y="52" width="336" height="216" rx="54" fill="#f0d8ad"/>' +
          web + cells +
          leader(410, 64, 440, 58, '表皮', 'end') +
          leader(200, 248, 372, 276, '气孔壁') +
          leader(150, 120, 58, 84, '气孔', 'end'),
          '#fdf8f1'
        );
      },
      analysis: {
        summary: '面包本质上是由面筋网络与糊化淀粉构成的固相骨架，包裹发酵产生的 CO₂ 气泡。气孔的孔径分布和孔壁强度共同决定柔软度、弹性与咀嚼时的回弹表现。',
        intents: {
          texture: '小而均匀的气孔带来细腻柔软口感；大气孔与薄壁结构更易塌陷、吃起来偏韧。',
          nutrition: '主要能量来自淀粉，面筋提供蛋白；表皮色泽来自美拉德反应，也带来风味物质。',
          process: '发酵时间、面团含水率、整形排气与炉温共同决定气孔形状与大小。',
          quality: '按压回弹性、气孔均匀度与表皮色泽是常用感官评价指标。',
          structure: '由外向内为表皮、过渡层与蜂窝状气孔结构，孔壁是面筋-淀粉复合连续相。'
        },
        insights: [
          { title: '持气性来自面筋：', text: '面筋网络的强度决定气泡能否在发酵和烘烤初期保持形状。' },
          { title: '孔径分布影响口感：', text: '均匀细密的气孔让口感更柔软，孔径差异过大会产生粗糙感。' },
          { title: '淀粉糊化固定结构：', text: '烘烤中淀粉吸水糊化并固定气泡壁，冷却后部分回生导致硬化。' }
        ],
        nutrition: [
          { label: '碳水化合物', value: '约 49%', pct: 82 },
          { label: '蛋白质', value: '约 9%', pct: 38 },
          { label: '水分', value: '约 36%', pct: 60 },
          { label: '脂肪', value: '约 3%', pct: 20 }
        ],
        tips: ['适当提高面团含水量并充分揉面，可形成更薄更有弹性的气孔壁。', '冷却后再切割可避免内部湿热气体逸出导致结构塌陷。'],
        confidence: 0.93,
        qa: [
          { keys: ['气孔', '大', '小', '均匀'], answer: '气孔大小受发酵速度、面筋强度和整形手法影响。发酵过度或面筋不足会让气泡合并成大气孔；充分揉面、适度排气与稳定炉温有助于形成均匀细密的蜂窝。' },
          { keys: ['硬', '老化', '回生', '变硬'], answer: '面包变硬主要是淀粉回生：糊化的淀粉分子在冷却贮藏中重新结晶。升温复烤可暂时逆转，长期抑制可依靠保湿包装、添加酶制剂或适量油脂。' },
          { keys: ['表皮', '颜色', '美拉德'], answer: '表皮褐色来自还原糖与氨基酸的美拉德反应以及部分糖的焦糖化，同时生成烘焙特有的香气物质。' }
        ],
        suggestions: ['为什么面包会有大气孔？', '面包变硬是淀粉回生吗？', '表皮颜色是怎么形成的？']
      }
    },

    {
      id: 'steak',
      name: '牛肉肌肉纹理',
      category: '肉蛋水产',
      subtitle: '骨骼肌 · 横纹与脂肪分布',
      description: '肌纤维束、结缔组织与肌间脂肪构成复合结构，是嫩度与多汁性的物质基础。',
      tags: ['肉类', '肌纤维', '大理石纹'],
      layers: [
        { name: '肌外膜 / 肌束膜', detail: '胶原纤维包裹肌束，含量越高通常韧性越强。', color: '#f0e4d5' },
        { name: '肌纤维', detail: '基本收缩单位，直径与长短影响咀嚼阻力和肉的细嫩程度。', color: '#b34c55' },
        { name: '肌间脂肪（大理石纹）', detail: '沉积于肌束之间的脂肪，加热后润滑肌纤维并携带香气。', color: '#fff0dc' }
      ],
      svg: function (u) {
        var fibers = '';
        for (var i = 0; i < 9; i++) {
          var y = 96 + i * 16;
          fibers += '<path d="M86 ' + y + ' C170 ' + (y - 14) + ' 250 ' + (y + 14) + ' 390 ' + (y - 6) + '" stroke="#d27377" stroke-width="6" fill="none" opacity=".55"/>';
        }
        return frame(
          '<defs><clipPath id="st' + u + '"><path d="M68 152 C78 92 148 64 236 70 C322 76 390 98 400 156 C410 220 330 262 240 254 C150 246 62 214 68 152Z"/></clipPath></defs>' +
          '<path d="M68 152 C78 92 148 64 236 70 C322 76 390 98 400 156 C410 220 330 262 240 254 C150 246 62 214 68 152Z" fill="#a3424b" stroke="#84323a" stroke-width="3"/>' +
          '<g clip-path="url(#st' + u + ')">' + fibers +
          '<path d="M92 132 Q160 112 220 146 T390 128 M110 200 Q190 176 260 210 T398 190" stroke="#ffe9d5" stroke-width="8" fill="none" opacity=".9"/>' +
          '<path d="M180 74 Q196 140 170 250 M300 80 Q286 150 318 248" stroke="#f3dcc9" stroke-width="3" stroke-dasharray="7 6" fill="none" opacity=".85"/>' +
          '</g>' +
          leader(200, 110, 356, 70, '肌纤维') +
          leader(250, 200, 360, 246, '肌间脂肪') +
          leader(118, 92, 54, 62, '肌束膜', 'end'),
          '#fdf5f3'
        );
      },
      analysis: {
        summary: '牛肉的嫩度由肌纤维直径、肌束膜胶原含量与肌间脂肪分布共同决定。加热过程中胶原收缩、肌纤维脱水，脂肪则起到润滑与香气载体作用。',
        intents: {
          texture: '肌纤维越细、结缔组织越少，剪切力越低；大理石纹丰富通常带来更高的多汁性。',
          nutrition: '优质蛋白与血红素铁含量高，肌间脂肪增加能量的同时也带来风味。',
          process: '低温慢煮可让胶原逐步转化为明胶；高温快煎则依靠美拉德反应形成表面风味。',
          quality: '大理石纹等级、肉色与滴水损失是常见的品质评价指标。',
          structure: '由肌外膜、肌束膜、肌内膜包裹肌纤维束，脂肪沉积在肌束间隙形成大理石纹。'
        },
        insights: [
          { title: '结缔组织决定基础韧性：', text: '胶原含量高且交联程度高的部位，需要更长时间熟化或慢煮。' },
          { title: '大理石纹提升多汁感：', text: '肌间脂肪受热融化，减少纤维间摩擦并带来浓郁肉香。' },
          { title: '肌纤维方向影响刀工：', text: '逆纹切割可缩短纤维，显著降低咀嚼阻力。' }
        ],
        nutrition: [
          { label: '蛋白质', value: '约 20%', pct: 78 },
          { label: '脂肪', value: '约 8%', pct: 40 },
          { label: '水分', value: '约 70%', pct: 88 },
          { label: '血红素铁', value: '较丰富', pct: 64 }
        ],
        tips: ['成熟（排酸）处理可借助内源蛋白酶降解肌纤维与结缔组织，改善嫩度。', '烹饪后静置数分钟再切，有助于肉汁重新分布，减少汁液流失。'],
        confidence: 0.94,
        qa: [
          { keys: ['嫩', '嚼不动', '逆纹', '刀工'], answer: '嫩度主要取决于肌纤维与结缔组织。逆着肌纤维方向切可以缩短纤维长度，明显降低咀嚼阻力；选择结缔组织少的部位、适当熟化和低温慢煮也有效。' },
          { keys: ['大理石纹', '脂肪', '雪花'], answer: '大理石纹是沉积在肌束之间的脂肪。加热时它融化并润滑肌纤维，提升多汁性与香气，因此常被用作牛肉等级评定重要指标。' },
          { keys: ['煎', '烤', '美拉德', '温度'], answer: '高温使表面快速脱水并发生美拉德反应，形成褐色外壳与烤肉香；内部温度过高则肌纤维过度收缩脱水，口感变柴。' }
        ],
        suggestions: ['怎样让牛肉更嫩？', '大理石纹为什么影响风味？', '煎牛排时温度怎么控制？']
      }
    },

    {
      id: 'milk',
      name: '牛乳乳化体系',
      category: '乳制品',
      subtitle: '乳液 · 脂肪球与酪蛋白胶束',
      description: '脂肪球、酪蛋白胶束与乳清相构成的多相分散体系，决定了牛乳的稳定性与加工特性。',
      tags: ['乳制品', '乳化', '酪蛋白'],
      layers: [
        { name: '脂肪球', detail: '被脂肪球膜包裹的甘油三酯液滴，直径约 0.1–10 μm。', color: '#8fd0c8' },
        { name: '酪蛋白胶束', detail: '由酪蛋白与胶体磷酸钙构成的纳米颗粒，赋予牛乳白色外观。', color: '#9fb4c8' },
        { name: '乳清相', detail: '含乳清蛋白、乳糖与矿物质的连续水相。', color: '#e8f4f3' }
      ],
      svg: function (u) {
        var micelles = dots(78, 240, 160, 105, '#a8bcc9', 2);
        var globules = '';
        var spots = [[150, 105, 34], [290, 120, 26], [205, 220, 30], [330, 210, 22], [115, 200, 18]];
        spots.forEach(function (p, i) {
          globules += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '" fill="#fff" stroke="#63b8ad" stroke-width="4"/>' +
            '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (p[2] - 6) + '" fill="#eaf8f5"/>';
        });
        return frame(
          '<circle cx="240" cy="160" r="130" fill="#eaf5f4" stroke="#c5e1dd" stroke-width="3"/>' +
          micelles + globules +
          leader(180, 105, 66, 76, '脂肪球', 'end') +
          leader(255, 172, 372, 150, '酪蛋白胶束') +
          leader(220, 262, 360, 270, '乳清相'),
          '#f4fbf9'
        );
      },
      analysis: {
        summary: '牛乳是脂肪球分散于水相中的复杂乳状液，酪蛋白胶束与乳清蛋白共同构成胶体体系。均质通过减小脂肪球粒径来抑制上浮分层，热处理则改变乳清蛋白的变性状态。',
        intents: {
          texture: '脂肪球越小、分布越均匀，口感越顺滑；奶油感与脂肪含量和球膜状态密切相关。',
          nutrition: '提供优质蛋白、钙与乳糖；酪蛋白胶束中的胶体磷酸钙是钙的重要来源。',
          process: '均质、巴氏杀菌与超高温处理分别针对粒径、微生物与货架期。',
          quality: '通过酸度、菌落总数、脂肪上浮速度与凝乳性能判断品质。',
          structure: '多相分散体系：脂肪球为分散相，乳清为连续相，酪蛋白胶束悬浮其中。'
        },
        insights: [
          { title: '脂肪球膜维持稳定：', text: '膜上的磷脂与蛋白质防止脂肪球聚并，均质后膜面积增大。' },
          { title: '酪蛋白胶束带来白度：', text: '胶束对光散射使牛乳呈不透明乳白色，并参与凝乳形成。' },
          { title: '热处理改变蛋白状态：', text: '乳清蛋白在加热后变性，可与酪蛋白相互作用，影响凝胶性质。' }
        ],
        nutrition: [
          { label: '水分', value: '约 87%', pct: 87 },
          { label: '脂肪', value: '约 3.5%', pct: 35 },
          { label: '蛋白质', value: '约 3.0%', pct: 30 },
          { label: '乳糖', value: '约 4.8%', pct: 45 }
        ],
        tips: ['均质后脂肪球粒径下降，可显著减缓奶油上浮并提升口感均匀度。', '酸奶生产中，热处理强度会改变凝胶强度与乳清析出倾向。'],
        confidence: 0.95,
        qa: [
          { keys: ['均质', '分层', '脂肪球'], answer: '均质通过高压将脂肪球破碎成更小颗粒，使其布朗运动足以抵抗上浮，同时增大表面积让更多膜蛋白吸附，从而抑制聚并和奶油层形成。' },
          { keys: ['酪蛋白', '凝乳', '酸奶', '奶酪'], answer: '酪蛋白胶束在酸度下降或凝乳酶作用下失去稳定性并聚集形成凝胶网络，包裹脂肪球与水分，这就是酸奶和奶酪凝固的基础。' },
          { keys: ['乳糖', '不耐', '营养'], answer: '乳糖是牛乳主要碳水来源，需要乳糖酶分解后吸收。乳糖不耐受人群可选择低乳糖产品或发酵乳，其中部分乳糖已被微生物分解。' }
        ],
        suggestions: ['均质为什么能防止奶油分层？', '酸奶凝固的原理是什么？', '牛乳中的钙在哪里？']
      }
    },

    {
      id: 'tomato',
      name: '番茄果实结构',
      category: '果蔬',
      subtitle: '茄科浆果 · 横切面',
      description: '表皮、果肉与含种子的心室构成浆果结构，胶质包裹种子形成独特多汁质地。',
      tags: ['蔬菜', '浆果', '种子', '心室'],
      layers: [
        { name: '表皮', detail: '单层细胞与角质层构成光滑外皮，影响光泽与失水速率。', color: '#d94136' },
        { name: '果肉（中果皮）', detail: '薄壁细胞富含汁液与色素，是主要可食部分。', color: '#f3705e' },
        { name: '心室与种子', detail: '种子被胶质包裹，形成番茄特有的凝胶状结构。', color: '#f7c56e' }
      ],
      svg: function (u) {
        var chambers = '';
        for (var i = 0; i < 5; i++) {
          chambers += '<g transform="rotate(' + (i * 72) + ' 220 160)">' +
            '<ellipse cx="220" cy="108" rx="30" ry="44" fill="#e8574a"/>' +
            '<ellipse cx="220" cy="108" rx="18" ry="30" fill="#f8bdab" opacity=".85"/>' +
            '<ellipse cx="220" cy="100" rx="4" ry="6" fill="#f6d27a"/>' +
            '<ellipse cx="214" cy="120" rx="4" ry="6" fill="#f6d27a"/>' +
            '</g>';
        }
        return frame(
          '<circle cx="220" cy="160" r="122" fill="#d63c33" stroke="#b72e28" stroke-width="4"/>' +
          '<circle cx="220" cy="160" r="112" fill="#ef6a58"/>' +
          chambers +
          '<circle cx="220" cy="160" r="20" fill="#fff0df" opacity=".9"/>' +
          leader(330, 92, 388, 66, '表皮') +
          leader(292, 190, 386, 206, '果肉') +
          leader(220, 108, 76, 82, '心室与种子', 'end'),
          '#fff5f2'
        );
      },
      analysis: {
        summary: '番茄属于浆果，果实由表皮、发达的果肉薄壁组织与多个心室构成。种子周围的胶质富含果胶，是番茄酱体黏度与稠厚口感的重要来源。',
        intents: {
          texture: '果肉细胞膨压与果胶状态决定软硬；胶质丰富的品种更适合制作浓稠酱料。',
          nutrition: '富含番茄红素、维生素 C 与有机酸，番茄红素为脂溶性，搭配油脂更利于吸收。',
          process: '热加工破坏细胞结构并释放果胶，同时使番茄红素更易被人体利用。',
          quality: '色泽均匀度、果肩硬度与蒂部状态是成熟度与新鲜度的判断依据。',
          structure: '横切面可见表皮、果肉、放射状心室以及被胶质包裹的种子。'
        },
        insights: [
          { title: '胶质决定酱体稠度：', text: '种子周围的胶状物富含果胶，是番茄制品黏度的主要贡献者。' },
          { title: '色素位于细胞中：', text: '番茄红素积累在有色体中，成熟过程中类胡萝卜素合成显著增强。' },
          { title: '酸糖比塑造风味：', text: '柠檬酸、苹果酸与可溶性糖的比例决定番茄的酸甜平衡。' }
        ],
        nutrition: [
          { label: '水分', value: '约 95%', pct: 95 },
          { label: '可溶性糖', value: '约 3%', pct: 28 },
          { label: '膳食纤维', value: '约 1.2%', pct: 25 },
          { label: '番茄红素', value: '较丰富', pct: 72 }
        ],
        tips: ['制作番茄酱时适度破碎并加热，可释放果胶形成自然稠度。', '番茄红素为脂溶性，与少量油脂同食有助于提高吸收率。'],
        confidence: 0.93,
        qa: [
          { keys: ['番茄红素', '吸收', '营养'], answer: '番茄红素是脂溶性类胡萝卜素，主要存在于果肉细胞的有色体中。加热破壁并配合少量油脂，可提高其在肠道中的释放与吸收率。' },
          { keys: ['酱', '浓稠', '果胶'], answer: '番茄种子周围的胶质富含果胶。破碎加热后果胶溶出，形成黏稠体系，因此带籽带胶的原料更适合做浓稠番茄酱。' },
          { keys: ['催熟', '成熟', '乙烯'], answer: '番茄属于跃变型果实，采后可通过乙烯调控成熟进程。低温会抑制风味物质形成，因此长期冷藏的番茄风味往往下降。' }
        ],
        suggestions: ['番茄红素如何更好吸收？', '番茄酱的稠度来自哪里？', '番茄采后如何催熟？']
      }
    },

    {
      id: 'egg',
      name: '鸡蛋内部结构',
      category: '肉蛋水产',
      subtitle: '禽蛋 · 纵切面',
      description: '蛋壳、壳膜、蛋白与蛋黄构成的分层体系，系带负责固定蛋黄位置。',
      tags: ['蛋品', '蛋白', '蛋黄'],
      layers: [
        { name: '蛋壳与壳膜', detail: '碳酸钙外壳具微孔，内附双层壳膜，构成物理与微生物屏障。', color: '#e6dcc9' },
        { name: '蛋白', detail: '多层水溶液，含卵清蛋白、溶菌酶等，兼具营养与抗菌功能。', color: '#f2f6e9' },
        { name: '蛋黄', detail: '富含脂质、卵磷脂与色素的球形体系，由卵黄膜包裹。', color: '#f4a52b' },
        { name: '系带', detail: '扭转的蛋白索，连接蛋黄两端，使其保持居中。', color: '#fffaf0' }
      ],
      svg: function (u) {
        var eggPath = 'M240 28 C310 28 352 120 352 190 C352 260 306 300 240 300 C174 300 128 260 128 190 C128 120 170 28 240 28Z';
        return frame(
          '<path d="' + eggPath + '" fill="#f3ead9" stroke="#d6c8ae" stroke-width="6"/>' +
          '<path d="' + eggPath + '" transform="translate(240 164) scale(.94) translate(-240 -164)" fill="#f7f9ee" stroke="#ded5c0" stroke-width="2"/>' +
          '<ellipse cx="240" cy="184" rx="66" ry="62" fill="#f4a52b" stroke="#dc8b1a" stroke-width="3"/>' +
          '<ellipse cx="232" cy="166" rx="22" ry="14" fill="#ffc25e" opacity=".55"/>' +
          '<path d="M148 170 Q196 186 190 214 Q182 236 152 246 M332 170 Q284 186 290 214 Q298 236 328 246" stroke="#fffdf4" stroke-width="9" fill="none" opacity=".95"/>' +
          '<ellipse cx="240" cy="72" rx="30" ry="14" fill="#eef3e5" stroke="#d8e0cc" stroke-width="2"/>' +
          leader(340, 120, 408, 92, '蛋壳') +
          leader(300, 214, 400, 238, '蛋白') +
          leader(240, 196, 386, 290, '蛋黄') +
          leader(160, 214, 58, 252, '系带', 'end'),
          '#fcfaf4'
        );
      },
      analysis: {
        summary: '鸡蛋是一个自给自足的封闭式营养体系。蛋壳与壳膜提供屏障，蛋白富含功能蛋白并具有抗菌活性，蛋黄则是脂质与脂溶性维生素的集中区域。',
        intents: {
          texture: '蛋白加热后由溶胶转为凝胶，蛋黄在较低温度开始凝固，二者凝固温度差决定溏心口感。',
          nutrition: '蛋白提供优质蛋白，蛋黄富含卵磷脂、胆固醇与脂溶性维生素。',
          process: '加热温度与时间决定蛋白凝固程度；过度加热会导致蛋白质过度收缩、质地变韧。',
          quality: '气室大小、蛋白稠度与蛋黄居中度常用于评价鲜度。',
          structure: '由外向内依次为蛋壳、壳膜、蛋白、系带与蛋黄，蛋黄由卵黄膜包裹。'
        },
        insights: [
          { title: '蛋白兼具营养与防护：', text: '溶菌酶等成分可抑制微生物生长，与物理屏障共同保护胚胎。' },
          { title: '蛋黄是脂质中心：', text: '蛋黄中的卵磷脂具有乳化性，是蛋黄酱等体系的关键成分。' },
          { title: '气室随贮藏增大：', text: '蛋内水分与 CO₂ 逸出使气室变大，可作为鲜度判断依据。' }
        ],
        nutrition: [
          { label: '蛋白质', value: '约 13%', pct: 52 },
          { label: '脂肪', value: '约 11%', pct: 46 },
          { label: '水分', value: '约 75%', pct: 75 },
          { label: '卵磷脂', value: '蛋黄富集', pct: 68 }
        ],
        tips: ['低温冷藏可减缓气室扩大与蛋白稀化，延长鲜度保持时间。', '制作溏心蛋时控制水温与时间，利用蛋白与蛋黄凝固温差获得理想质地。'],
        confidence: 0.96,
        qa: [
          { keys: ['溏心', '凝固', '温度', '煮'], answer: '蛋白约在 62–65°C 开始凝固，蛋黄约在 65–70°C 凝固，存在几度温差。控制加热时间与温度，就能得到蛋白凝固而蛋黄流心的溏心蛋。' },
          { keys: ['新鲜', '气室', '判断'], answer: '鲜度下降时蛋内水分和 CO₂ 通过蛋壳微孔逸出，气室变大、蛋白变稀、蛋黄膜变脆弱。照蛋观察气室大小是常用的鲜度判断方法。' },
          { keys: ['蛋黄酱', '乳化', '卵磷脂'], answer: '蛋黄中的卵磷脂是天然乳化剂，其亲水与疏水基团可稳定油水界面，使油脂以微小液滴分散在水相中，形成稳定的乳化酱体。' }
        ],
        suggestions: ['溏心蛋的温度怎么控制？', '如何通过气室判断鸡蛋新鲜度？', '蛋黄为什么能乳化油脂？']
      }
    },

    {
      id: 'salmon',
      name: '三文鱼肌节结构',
      category: '肉蛋水产',
      subtitle: '鱼类骨骼肌 · 肌节与脂肪层',
      description: '分节排列的肌纤维与肌间脂肪构成鱼肉特有的层状纹理与柔软质地。',
      tags: ['水产', '肌节', '脂肪'],
      layers: [
        { name: '表皮与皮下脂肪', detail: '薄层表皮下脂肪富集，是鱼体能量储备与风味来源。', color: '#9aa9a3' },
        { name: '肌节', detail: '由结缔组织分隔的短肌束，形成鱼肉特有的叠瓦状纹理。', color: '#ef8b7d' },
        { name: '肌间脂肪', detail: '沿肌隔分布的脂肪纹路，加热后带来柔润多汁的口感。', color: '#fff2e4' }
      ],
      svg: function (u) {
        var segments = '';
        for (var i = 0; i < 8; i++) {
          var x = 110 + i * 37;
          segments += '<path d="M' + x + ' 96 Q' + (x - 18) + ' 160 ' + (x + 2) + ' 230" stroke="#d97068" stroke-width="4" fill="none" opacity=".8"/>' +
            '<path d="M' + (x + 2) + ' 110 Q' + (x - 10) + ' 160 ' + (x + 8) + ' 214" stroke="#fff0e1" stroke-width="3" fill="none" opacity=".9"/>';
        }
        return frame(
          '<path d="M78 82 Q240 54 404 84 Q418 160 400 238 Q240 268 80 238 Q64 160 78 82Z" fill="#ef8b7d" stroke="#d36f65" stroke-width="3"/>' +
          '<path d="M78 82 Q240 54 404 84 L404 98 Q240 72 78 100Z" fill="#9aa9a3"/>' +
          segments +
          leader(300, 88, 330, 52, '表皮 / 皮下脂肪') +
          leader(220, 168, 392, 190, '肌节') +
          leader(150, 208, 60, 258, '肌间脂肪', 'end'),
          '#fdf5f3'
        );
      },
      analysis: {
        summary: '鱼肉肌纤维短且按肌节分节排列，肌间结缔组织少，因此质地比畜肉更柔软。三文鱼的肌间脂肪丰富，加热后融化带来柔润口感与特征风味。',
        intents: {
          texture: '肌节短、胶原少使鱼肉易碎；加热过度会让肌纤维收缩并挤出水分，质地变柴。',
          nutrition: '富含优质蛋白与长链 Omega-3 脂肪酸（EPA、DHA），有利心血管健康。',
          process: '低温慢煮或低温烘烤可减少肌纤维过度收缩；生食需关注寄生虫与冷链控制。',
          quality: '肉色鲜艳、肌纹清晰、弹性良好且无明显腥味是鲜度的重要指标。',
          structure: '肌节由结缔组织分隔呈叠瓦状排列，脂肪沿肌隔沉积形成白色纹路。'
        },
        insights: [
          { title: '短肌节带来柔软质地：', text: '鱼类肌肉为适应水中运动，肌纤维短且分节，咀嚼阻力明显低于畜肉。' },
          { title: '脂肪纹路是风味来源：', text: '肌间脂肪富含不饱和脂肪酸，加热融化后提升多汁感与香气。' },
          { title: '结缔组织少且耐热弱：', text: '鱼肉胶原含量低，过度加热更容易出现肉质松散与汁液流失。' }
        ],
        nutrition: [
          { label: '蛋白质', value: '约 20%', pct: 78 },
          { label: '脂肪', value: '约 13%', pct: 52 },
          { label: '水分', value: '约 65%', pct: 65 },
          { label: 'Omega-3', value: '含量较高', pct: 80 }
        ],
        tips: ['低温烹饪（约 45–52°C）可保持鱼肉嫩度，避免肌纤维剧烈收缩。', '生食产品须依托规范冷冻处理与全程冷链，控制寄生虫与微生物风险。'],
        confidence: 0.92,
        qa: [
          { keys: ['肌节', '纹理', '嫩'], answer: '鱼肉的肌纤维按短肌节排列，肌隔中结缔组织较少，因此质地柔软、容易呈瓣状分离。这也是鱼肉与畜肉在口感上的主要差异。' },
          { keys: ['omega', '脂肪酸', '营养', 'dha'], answer: '三文鱼富含 EPA 与 DHA 等长链 Omega-3 脂肪酸，主要存在于肌间脂肪中。它们对心血管健康有益，但烹饪温度过高会造成部分损失。' },
          { keys: ['生食', '刺身', '寄生虫', '安全'], answer: '生食三文鱼需经过规范的低温冷冻处理以杀灭寄生虫，并在全程冷链条件下保存。家庭自制生食风险较高，建议选择有资质的产品。' }
        ],
        suggestions: ['鱼肉为什么比畜肉更嫩？', '低温烹饪如何保持嫩度？', '生食三文鱼要注意什么？']
      }
    }
  ];

  /* ---------------- DOM ---------------- */
  var els = {};
  var state = {
    category: '全部',
    keyword: '',
    selectedId: null,
    report: null,
    histories: {},
    tab: 'analysis',
    busy: false,
    toastTimer: null
  };

  function $(id) { return document.getElementById(id); }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function currentFood() {
    return FOODS.filter(function (f) { return f.id === state.selectedId; })[0] || null;
  }

  function toast(message) {
    els.toast.textContent = message;
    els.toast.classList.add('is-show');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(function () { els.toast.classList.remove('is-show'); }, 2200);
  }

  /* ---------------- 图库渲染 ---------------- */
  function categories() {
    var list = ['全部'];
    FOODS.forEach(function (f) { if (list.indexOf(f.category) < 0) list.push(f.category); });
    return list;
  }

  function renderFilters() {
    els.categoryFilters.innerHTML = categories().map(function (cat) {
      var active = cat === state.category ? ' is-active' : '';
      return '<button type="button" class="filter-chip' + active + '" data-category="' + esc(cat) + '">' + esc(cat) + '</button>';
    }).join('');
  }

  function filteredFoods() {
    var kw = state.keyword.trim().toLowerCase();
    return FOODS.filter(function (f) {
      var categoryOk = state.category === '全部' || f.category === state.category;
      if (!categoryOk) return false;
      if (!kw) return true;
      var haystack = [f.name, f.subtitle, f.description, f.category].concat(f.tags, f.layers.map(function (l) { return l.name; })).join(' ').toLowerCase();
      return haystack.indexOf(kw) > -1;
    });
  }

  function renderGallery() {
    var list = filteredFoods();
    els.galleryCount.textContent = list.length + ' 项';
    els.galleryEmpty.hidden = list.length > 0;
    els.galleryGrid.innerHTML = list.map(function (f, i) {
      var selected = f.id === state.selectedId ? ' is-selected' : '';
      return '<button type="button" class="gallery-card' + selected + '" data-id="' + esc(f.id) + '" style="animation-delay:' + Math.min(i * 22, 220) + 'ms" aria-pressed="' + (selected ? 'true' : 'false') + '">' +
        '<span class="card-thumb">' + f.svg(f.id + '-thumb') + '</span>' +
        '<span class="card-info">' +
        '<span class="card-cat">' + esc(f.category) + '</span>' +
        '<h4>' + esc(f.name) + '</h4>' +
        '<p>' + esc(f.tags.join(' · ')) + '</p>' +
        '</span></button>';
    }).join('');
  }

  /* ---------------- 结构区渲染 ---------------- */
  function renderStructure(food) {
    els.visualStage.innerHTML = food.svg(food.id + '-main');
    els.legendList.innerHTML = food.layers.map(function (l) {
      return '<span class="legend-item"><i class="legend-dot" style="background:' + esc(l.color) + '"></i>' + esc(l.name) + '</span>';
    }).join('');
    els.layerList.innerHTML = food.layers.map(function (l, i) {
      return '<li><span class="layer-index">' + (i + 1) + '</span><div><b>' + esc(l.name) + '</b><span>' + esc(l.detail) + '</span></div></li>';
    }).join('');
    els.visualHint.textContent = food.subtitle;
  }

  /* ---------------- 报告渲染 ---------------- */
  function reportHTML(report) {
    var focusHTML = report.focus
      ? '<div class="report-section"><div class="section-title"><i></i><h4>本次聚焦</h4><span class="hint">' + esc(report.intent || '定向解析') + '</span></div><div class="summary-box"><p>' + esc(report.focus) + '</p></div></div>'
      : '';

    var insightHTML = (report.insights || []).map(function (item, i) {
      return '<li><span class="insight-num">' + (i + 1) + '</span><span><b>' + esc(item.title) + '</b>' + esc(item.text) + '</span></li>';
    }).join('');

    var nutriHTML = (report.nutrition || []).map(function (n) {
      var pct = Math.max(0, Math.min(100, Number(n.pct) || 0));
      return '<div class="nutri-row"><span>' + esc(n.label) + '</span><span class="nutri-bar"><i style="width:' + pct + '%"></i></span><span class="nutri-value">' + esc(n.value) + '</span></div>';
    }).join('');

    var tipsHTML = (report.tips || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    var confidence = Math.round((Number(report.confidence) || 0.9) * 100);

    return '<div class="report-section">' +
      '<div class="section-title"><i></i><h4>概览</h4><span class="hint">AI SUMMARY</span></div>' +
      '<div class="summary-box"><p>' + esc(report.summary) + '</p></div></div>' +
      focusHTML +
      '<div class="report-section"><div class="section-title"><i></i><h4>关键洞察</h4></div><ul class="insight-list">' + insightHTML + '</ul></div>' +
      '<div class="report-section"><div class="section-title"><i></i><h4>成分特征</h4><span class="hint">典型值 · 随品种变化</span></div><div class="nutrition-grid">' + nutriHTML + '</div></div>' +
      '<div class="report-section"><div class="section-title"><i></i><h4>应用建议</h4></div><ul class="tip-list">' + tipsHTML + '</ul></div>' +
      '<div class="confidence-row"><span>置信度 ' + confidence + '%</span><span class="confidence-track"><i style="width:' + confidence + '%"></i></span><span>生成于 ' + esc(report.generatedAt) + ' · ' + (report.source === 'remote' ? '远程接口' : '本地知识库') + '</span></div>';
  }

  function showLoadingReport() {
    els.report.innerHTML = '<div class="loading-block">' +
      '<div class="skeleton w45"></div><div class="skeleton"></div><div class="skeleton w85"></div>' +
      '<div class="skeleton w70"></div><div class="skeleton"></div><div class="skeleton w45"></div></div>';
  }

  function runAnalysis() {
    var food = currentFood();
    if (!food || state.busy) return;
    state.busy = true;
    els.reanalyzeBtn.disabled = true;
    els.reanalyzeBtn.classList.add('is-loading');
    els.aiSubtitle.textContent = '正在解析「' + food.name + '」…';
    showLoadingReport();

    FoodAI.analyze(food).then(function (report) {
      state.report = report;
      els.report.innerHTML = reportHTML(report);
      els.aiSubtitle.textContent = '已完成解析 · ' + report.generatedAt;
    }).catch(function (err) {
      els.report.innerHTML = '<div class="report-empty"><div class="empty-icon">!</div><p>解析失败</p><span>' + esc(err && err.message ? err.message : '请稍后重试') + '</span></div>';
      els.aiSubtitle.textContent = '解析失败，请重试';
    }).finally(function () {
      state.busy = false;
      els.reanalyzeBtn.disabled = false;
      els.reanalyzeBtn.classList.remove('is-loading');
    });
  }

  /* ---------------- 选择样本 ---------------- */
  function selectFood(id) {
    var food = FOODS.filter(function (f) { return f.id === id; })[0];
    if (!food) return;
    state.selectedId = id;
    els.foodTitle.textContent = food.name;
    els.foodCategory.textContent = food.category;
    els.foodSubtitle.textContent = food.subtitle;
    els.foodDescription.textContent = food.description;
    renderGallery();
    renderStructure(food);
    renderChat();
    runAnalysis();
  }

  /* ---------------- 对话 ---------------- */
  function messageHTML(role, text) {
    var avatar = role === 'user' ? '我' : '✦';
    return '<div class="msg msg-' + role + '"><span class="msg-avatar">' + avatar + '</span><div class="msg-body">' + esc(text) + '</div></div>';
  }

  function renderChat() {
    var food = currentFood();
    var history = food ? (state.histories[food.id] || []) : [];
    var html = history.map(function (m) { return messageHTML(m.role, m.text); }).join('');
    els.chatLog.innerHTML = html || '<div class="chat-empty" id="chatEmpty">' + (food ? '选择下方推荐问题，或直接输入你想了解的内容。' : '选择样本后，就可以针对它的结构继续提问。') + '</div>';
    els.suggestions.innerHTML = food ? (food.suggestions || []).map(function (s) {
      return '<button type="button" class="suggestion-chip">' + esc(s) + '</button>';
    }).join('') : '';
    els.chatInput.disabled = !food;
    els.sendBtn.disabled = !food;
    scrollChat();
  }

  function scrollChat() { els.chatLog.scrollTop = els.chatLog.scrollHeight; }

  function appendMessage(role, text) {
    var empty = $('chatEmpty');
    if (empty) empty.remove();
    els.chatLog.insertAdjacentHTML('beforeend', messageHTML(role, text));
    scrollChat();
  }

  function askQuestion(question) {
    var food = currentFood();
    if (!food || !question || !question.trim()) return;
    if (state.busy) { toast('上一条回复还在生成中，请稍等'); return; }

    var q = question.trim();
    appendMessage('user', q);
    els.chatInput.value = '';
    els.chatInput.style.height = 'auto';
    appendMessage('ai', '');
    var pending = els.chatLog.lastElementChild.querySelector('.msg-body');
    pending.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>';
    state.busy = true;
    els.sendBtn.disabled = true;

    var history = state.histories[food.id] || (state.histories[food.id] = []);
    history.push({ role: 'user', text: q });

    FoodAI.ask(food, q, history.slice(0, -1)).then(function (result) {
      pending.textContent = result.answer;
      history.push({ role: 'ai', text: result.answer });
      scrollChat();
    }).catch(function (err) {
      pending.textContent = '回答失败：' + (err && err.message ? err.message : '请稍后重试');
    }).finally(function () {
      state.busy = false;
      els.sendBtn.disabled = false;
      els.chatInput.disabled = false;
      els.chatInput.focus();
    });
  }

  /* ---------------- 事件绑定 ---------------- */
  function switchTab(name) {
    state.tab = name;
    var isAnalysis = name === 'analysis';
    els.tabBtnAnalysis.classList.toggle('is-active', isAnalysis);
    els.tabBtnChat.classList.toggle('is-active', !isAnalysis);
    els.tabBtnAnalysis.setAttribute('aria-selected', String(isAnalysis));
    els.tabBtnChat.setAttribute('aria-selected', String(!isAnalysis));
    els.panelAnalysis.hidden = !isAnalysis;
    els.panelChat.hidden = isAnalysis;
    if (!isAnalysis) scrollChat();
  }

  function bindEvents() {
    els.categoryFilters.addEventListener('click', function (e) {
      var btn = e.target.closest('.filter-chip');
      if (!btn) return;
      state.category = btn.dataset.category;
      renderFilters();
      renderGallery();
    });

    els.searchInput.addEventListener('input', function (e) {
      state.keyword = e.target.value;
      renderGallery();
    });

    els.galleryGrid.addEventListener('click', function (e) {
      var card = e.target.closest('.gallery-card');
      if (card) selectFood(card.dataset.id);
    });

    els.reanalyzeBtn.addEventListener('click', function () {
      var food = currentFood();
      if (food) toast('正在重新解析「' + food.name + '」');
      runAnalysis();
    });

    els.tabBtnAnalysis.addEventListener('click', function () { switchTab('analysis'); });
    els.tabBtnChat.addEventListener('click', function () { switchTab('chat'); });

    els.chatForm.addEventListener('submit', function (e) {
      e.preventDefault();
      askQuestion(els.chatInput.value);
    });

    els.chatInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        askQuestion(els.chatInput.value);
      }
    });

    els.chatInput.addEventListener('input', function () {
      els.chatInput.style.height = 'auto';
      els.chatInput.style.height = Math.min(els.chatInput.scrollHeight, 110) + 'px';
    });

    els.suggestions.addEventListener('click', function (e) {
      var chip = e.target.closest('.suggestion-chip');
      if (!chip) return;
      askQuestion(chip.textContent);
    });

    els.helpBtn.addEventListener('click', function () {
      if (typeof els.helpDialog.showModal === 'function') els.helpDialog.showModal();
      else toast('当前浏览器不支持弹窗，请直接阅读本页说明');
    });
    els.closeHelpBtn.addEventListener('click', function () { els.helpDialog.close(); });
    els.helpDialog.addEventListener('click', function (e) {
      if (e.target === els.helpDialog) els.helpDialog.close();
    });
  }

  /* ---------------- 启动 ---------------- */
  function init() {
    [
      'galleryCount', 'categoryFilters', 'searchInput', 'galleryGrid', 'galleryEmpty',
      'foodTitle', 'foodCategory', 'foodSubtitle', 'foodDescription', 'reanalyzeBtn',
      'visualStage', 'legendList', 'layerList', 'visualHint',
      'aiSubtitle', 'report', 'chatLog', 'suggestions', 'chatForm', 'chatInput', 'sendBtn',
      'tabBtnAnalysis', 'tabBtnChat', 'panelAnalysis', 'panelChat',
      'toast', 'helpBtn', 'helpDialog', 'closeHelpBtn'
    ].forEach(function (id) { els[id] = $(id); });

    renderFilters();
    renderGallery();
    bindEvents();
    selectFood(FOODS[0].id);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
