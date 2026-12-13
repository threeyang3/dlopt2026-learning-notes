import { exercises, type Exercise } from "./homework";
import { hw1Focus } from "./focus-hw1";
import { hw2Focus } from "./focus-hw2";
import { hw3Focus } from "./focus-hw3";

interface Guidance {
  primary: string;
  must: string;
  key: string;
  trap: string;
  step?: number;
  application?: string;
}
const guides: Record<number, Record<number, Guidance>> = {
  1: hw1Focus,
  2: hw2Focus,
  3: hw3Focus,
};

// A question can require a different argument in a prerequisite lecture.
// Keep the two pieces of advice distinct while sharing the same exercise.
const prerequisites: Record<number, Record<string, Guidance>> = {
  2: {
    "hw1-7": {
      primary: "实对称矩阵的正交特征基",
      must: "从正定性推出每个特征值严格为正，说明为什么可以构造可逆平方根。",
      key: String.raw`取单位特征向量 $v$，在 $v^\top Av$ 中代入 $Av=\lambda v$，读出特征值的符号。`,
      trap: "如果只知道半正定，沿零特征值的方向走，非零向量的长度也可能被算成零。",
      step: 3,
      application: String.raw`单位向量 $v$ 满足 $Av=4v$，所以它的加权长度是 2。换到任一特征方向，长度都是对应特征值的正平方根。`,
    },
    "hw1-8": {
      primary: "实对称矩阵的正交特征基",
      must: "判断乘积中哪些矩阵具备实对称性，找出可以正交对角化的对象。",
      key: "先对正定矩阵构造对称平方根，再把另一个对称矩阵夹在两个平方根之间。",
      trap: String.raw`直接对 $AB$ 取转置会得到 $BA$。没有交换条件，不能假定乘积也是对称矩阵。`,
      step: 4,
      application: String.raw`沿图中两个正交方向把放大倍数 4 和 1 改成 2 和 1，就得到构造相似变换用的平方根。`,
    },
    "hw1-9": {
      primary: "实对称矩阵的正交特征基",
      must: "分清按特征值开方需要的正定性和选取正交特征基需要的对称性。",
      key: String.raw`先检查 $A$ 的特征值能否开方并取倒数。再检查变换后的 $B$ 是否仍实对称。`,
      trap: "分别对角化两个矩阵，通常会得到两组不同的基。题目要求两个二次型共用一次换元。",
      step: 4,
      application: String.raw`沿图里放大 4 倍的方向先把坐标减半，二次型的这一项就变成 $4(x/2)^2=x^2$。`,
    },
    "hw3-1": {
      primary: "标量复合损失的一阶与二阶导数",
      must: "对带标签的线性间隔求两次导数，解释二阶项的符号。",
      key: String.raw`把 $-y_i a_i$ 看成一个整体。求一次导数带出一个因子，求两次后得到外积。`,
      trap: String.raw`标签取 $\pm1$ 时，二阶项中的 $y_i^2$ 可以化为一，一阶项仍须保留标签。`,
      step: 3,
      application: String.raw`图中 $-2$ 在二阶导里出现两次，负号抵消。恢复样本下标后，标签也出现两次，给出 $y_i^2=1$。`,
    },
    "hw3-2": {
      primary: "5-条件数与-病态",
      must: "从正定二次函数的 Hessian 读出最陡和最平的方向，并比较它们的曲率。",
      key: String.raw`先写出两个方向的曲率，再用最大值除以最小值。固定步长 $1/L$，比较两轴剩下的比例。`,
      trap: "缩放全部曲率会改变合适的步长，但不会改变条件数。分子和分母应使用同一个矩阵。",
    },
  },
  3: {
    "hw3-3": {
      primary: "用平方长度控制内积",
      must: "把梯度差与位移的内积换成长度的乘积，给下降引理中的余项找上界。",
      key: String.raw`在 $\|b-tp\|^2$ 中选使残差最小的 $t$，用最小值非负得到内积上界。`,
      trap: String.raw`先单独处理 $p=0$，再除以 $\|p\|^2$。估计下降量只需上界，无需假定两个向量平行。`,
    },
    "hw3-6": {
      primary: "在加权内积中判断取等",
      must: "推导加权柯西–施瓦茨不等式，并说明两个向量满足什么条件时取等。",
      key: String.raw`用满列秩证明 $H=G^\top G$ 正定。投影残差为零时，两向量共线，最优系数的方向就确定了。`,
      trap: String.raw`只写不等式还不够。要从 $Gv=cGu$ 推到 $v=cu$，必须用到 $G$ 的零空间只有零向量。`,
      step: 3,
      application: String.raw`把第二坐标从 3 调到 0。两根柱子的差从 36 降到 0，此时 $v=2u$。原题中，系数向量也要与 $u$ 成比例才能取等。`,
    },
    "hw3-9": {
      primary: "用平方根选择坐标",
      must: "用正定矩阵的正交特征分解写出对称平方根，说明换元为何可逆。",
      key: String.raw`保持特征向量不动，把各特征值换成它的正平方根，再将所得矩阵自乘验算。`,
      trap: "逐元素开方一般得不到矩阵平方根。先在特征基下开方，最后把坐标换回去。",
    },
  },
};

export interface HomeworkPoint extends Guidance {
  q: Exercise;
  id: string;
  lecture: number;
  label: string;
  href: string;
  task: string;
}
export type SectionPoint = {
  point: HomeworkPoint;
  task: string;
  main: boolean;
};
const byLecture = new Map<number, HomeworkPoint[]>();
const bySection = new Map<string, SectionPoint[]>();

for (const q of exercises) {
  const id = `hw${q.book}-${q.number}`;
  for (const lecture of new Set(q.readings.map((r) => r.lecture))) {
    const info = prerequisites[lecture]?.[id] ?? guides[q.book][q.number];
    const readings = q.readings.filter((r) => r.lecture === lecture);
    const main = readings.find((r) => r.anchor === info?.primary);
    if (!main) continue;
    const point: HomeworkPoint = {
      ...info,
      q,
      id,
      lecture,
      href: `#lecture/${lecture}/${id}`,
      task: main.task,
      label: `HW${q.book} 第 ${q.number} 题`,
    };
    const points = byLecture.get(lecture) ?? [];
    points.push(point);
    byLecture.set(lecture, points);
    for (const r of readings) {
      const section = lecture + "/" + r.anchor;
      const group = bySection.get(section) ?? [];
      group.push({ point, task: r.task, main: r === main });
      bySection.set(section, group);
    }
  }
}
export function lecturePoints(lecture: number | string) {
  return typeof lecture === "number" ? (byLecture.get(lecture) ?? []) : [];
}
export function sectionPoints(lecture: number, anchor: string) {
  return bySection.get(lecture + "/" + anchor);
}
