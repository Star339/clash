// Sub-Store → 组合订阅 → 最后一项添加「脚本操作」。不依赖组合名称或本机地址。
function operator(nodes) {
  const aliases = new Map([["北美",1],["beimei",1],["big",2],["大机场",2],["mojie",3],["魔戒",3]]);
  function getRank(value) {
    const parts=String(value || "").normalize("NFKC").toLowerCase().split("/").map(s=>s.trim()).filter(Boolean);
    const ranks=parts.map(part=>aliases.get(part));
    return ranks.length && ranks[0] && ranks.every(r=>r===ranks[0]) ? ranks[0] : 4;
  }
  if (!Array.isArray(nodes) || !nodes.length) throw Error("组合无节点");
  if (!nodes.some(n=>getRank(n._subName)!==4)) throw Error("未匹配到任何订阅来源，请核对子订阅名称和 _subName");
  const regions = [
    ["HK", /🇭🇰|香港|广港|深港|Hong[ -]?Kong|\bHKG?\d*\b/i],
    ["TW", /🇹🇼|台湾|臺灣|台灣|台北|臺北|广台|Tai[ -]?wan|Taipei|\b(TW|TPE)\d*\b/i],
    ["JP", /🇯🇵|日本|东京|東京|大阪|埼玉|广日|川日|泉日|沪日|深日|Japan|Tokyo|Osaka|\b(JP|JPN|NRT|KIX)\d*\b/i],
    ["SG", /🇸🇬|新加坡|狮城|獅城|广新|Singapore|\b(SG|SGP|SIN)\d*\b/i],
    ["KR", /🇰🇷|韩国|韓國|首尔|首爾|春川|广韩|Korea|Seoul|\b(KR|KOR|ICN)\d*\b/i],
    ["US", /🇺🇸|美国|美國|美西|美东|广美|纽约|波特兰|达拉斯|俄勒冈|俄勒崗|凤凰城|费利蒙|硅谷|拉斯维加斯|洛杉矶|圣何塞|圣克拉拉|西雅图|弗吉尼亚|弗吉尼亞|芝加哥|United States|Virginia|Oregon|Los Angeles|Seattle|New York|\b(US|USA|LAX|SJC|IAD|SEA|NYC)\d*\b/i],
    ["CA", /🇨🇦|加拿大|多伦多|温哥华|Canada|Toronto|Vancouver|\b(CA|CAN|YVR|YYZ)\d*\b/i],
    ["GB", /🇬🇧|英国|英國|伦敦|London|United Kingdom|Britain|\b(GB|UK|LHR)\d*\b/i],
    ["DE", /🇩🇪|德国|德國|法兰克福|Frankfurt|Germany|\b(DE|DEU|FRA)\d*\b/i],
    ["IN", /🇮🇳|印度(?!尼西亚)|孟买|India\b|Mumbai|\b(IN|IND|BOM)\d*\b/i]
  ];
  const used = new Set();
  for (const n of nodes) {
    const rank = getRank(n._subName);
    const label = String(n.name || "").trim().replace(/[\r\n]/g, " ").replace(/\[P[1-4]-[A-Z]{2}\]/g, "").trim();
    const region = regions.find(([,re])=>re.test(label))?.[0] || "ZZ";
    const base = "[P"+rank+"-"+region+"] "+label;
    let next = base, i = 1;
    while (used.has(next)) next = base+" #"+(++i);
    n.name = next;
    used.add(next);
  }
  return nodes;
}
