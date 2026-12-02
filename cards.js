// カードマスターデータ（ここに追加していくだけで最大120種以上に拡張できます）
// image には "images/NJ-BP01-001.png" のようにPNGパスを指定してください。
// PNGファイルが存在しない場合でも、自動で仮カード画像が生成されます。
const CARD_DATA = [
  { id: "NJ-BP01-001", number: "001", name: "剣持刀也", set: "NJ-BP01", color: "紫", rarity: "CH", type: "チャンネル", image: "images/NJ-BP01-001.png" },
  { id: "NJ-BP01-001P", number: "001", name: "剣持刀也", set: "NJ-BP01", color: "紫", rarity: "CH★", type: "チャンネル", image: "images/NJ-BP01-001P.png" },
  { id: "NJ-BP01-003", number: "003", name: "家長むぎ", set: "NJ-BP01", color: "橙", rarity: "R", type: "ライバー", image: "images/NJ-BP01-003.png" },
  { id: "NJ-BP01-004", number: "004", name: "家長むぎ", set: "NJ-BP01", color: "橙", rarity: "N", type: "ライバー", image: "images/NJ-BP01-004.png" },
  { id: "NJ-BP01-005", number: "005", name: "剣持刀也", set: "NJ-BP01", color: "紫", rarity: "N", type: "ライバー", image: "images/NJ-BP01-005.png" },
  { id: "NJ-BP01-008", number: "008", name: "剣持刀也", set: "NJ-BP01", color: "紫", rarity: "SR", type: "ライバー", image: "images/NJ-BP01-008.png" },
  { id: "NJ-BP01-008P", number: "008", name: "剣持刀也", set: "NJ-BP01", color: "紫", rarity: "SR★★", type: "ライバー", image: "images/NJ-BP01-008P.png" },
  { id: "NJ-BP01-016", number: "016", name: "月ノ美兎", set: "NJ-BP01", color: "赤", rarity: "SR", type: "ライバー", image: "images/NJ-BP01-016.png" },
  { id: "NJ-BP01-016P", number: "016", name: "月ノ美兎", set: "NJ-BP01", color: "赤", rarity: "SR★★", type: "ライバー", image: "images/NJ-BP01-016P.png" },
  { id: "NJ-BP01-020", number: "020", name: "でびでび・でびる", set: "NJ-BP01", color: "藍", rarity: "N", type: "ライバー", image: "images/NJ-BP01-020.png" },
  { id: "NJ-BP01-021", number: "021", name: "伏見ガク", set: "NJ-BP01", color: "黄", rarity: "R", type: "ライバー", image: "images/NJ-BP01-021.png" },
  { id: "NJ-BP01-023", number: "023", name: "夕陽リリ", set: "NJ-BP01", color: "緑", rarity: "R", type: "ライバー", image: "images/NJ-BP01-023.png" },
  { id: "NJ-BP01-030", number: "030", name: "4発の弾丸", set: "NJ-BP01", color: "無", rarity: "N", type: "ステージ", image: "images/NJ-BP01-030.png" },
  { id: "NJ-BP01-032", number: "032", name: "椎名唯華", set: "NJ-BP01", color: "赤", rarity: "CH", type: "チャンネル", image: "images/NJ-BP01-032.png" },
  { id: "NJ-BP01-043", number: "043", name: "椎名唯華", set: "NJ-BP01", color: "赤", rarity: "SR", type: "ライバー", image: "images/NJ-BP01-043.png" },
  { id: "NJ-BP01-053", number: "053", name: "赤羽葉子のこわいはなし", set: "NJ-BP01", color: "紫", rarity: "N", type: "イベント", image: "images/NJ-BP01-053.png" },
  { id: "NJ-BP01-091", number: "091", name: "石神のぞみ", set: "NJ-BP01", color: "赤", rarity: "CH", type: "チャンネル", image: "images/NJ-BP01-091.png" },
  { id: "NJ-BP01-092", number: "092", name: "夜見れな", set: "NJ-BP01", color: "青", rarity: "CH", type: "チャンネル", image: "images/NJ-BP01-092.png" },
  { id: "NJ-BP01-100", number: "100", name: "IRIS ONE（サンプル）", set: "NJ-BP01", color: "無", rarity: "IO", type: "ライバー", image: "images/NJ-BP01-100.png" }
];