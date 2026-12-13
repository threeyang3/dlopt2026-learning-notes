import data from "./course.json";
export const course = data;
export const lectureTitle = (lecture: (typeof course)[number]) =>
  lecture.title.replace(/^第\s*\d+\s*讲[：:]\s*/, "");
export const labNames: Record<string, string> = {
  gd: "梯度下降",
  sgd: "随机梯度与 Adam",
  linear: "线性变换与 SVD",
  subspace: "低秩投影",
  zeroth: "零阶梯度估计",
  distributed: "分布式优化",
  "language-models": "语言模型与 RNN",
  attention: "Attention",
  flash: "分块 Attention",
  precision: "浮点精度",
  inference: "LoRA 与 KV Cache",
  resources: "优化器资源账本",
};
export const resource = (path: string) =>
  import.meta.env.BASE_URL + "resources/" + path;
