import hw1 from "../../workbook/hw1.md?raw";
import hw2 from "../../workbook/hw2.md?raw";
import hw3 from "../../workbook/hw3.md?raw";

function readingLink(line: string) {
  const match = /^- \[([^\]]+)\]\(#lecture\/(\d+)\/([^\s)]+)\)$/.exec(line);
  if (!match) throw Error("无效的先读小节链接 " + line);
  const [, task, lecture, anchor] = match;
  return {
    lecture: Number(lecture),
    anchor,
    task,
    href: "#lecture/" + lecture + "/" + encodeURIComponent(anchor),
  };
}

function questions(book: number, markdown: string) {
  return markdown
    .trim()
    .split(/^(?=## \d+\. )/m)
    .map((entry, index) => {
      const [header, prompt, hint, solution, challenge, answer, ...extra] =
        entry
          .trim()
          .split(/^### (?:题目|起笔提示|分步解答|换一道试试|核对思路)\s*$/m)
          .map((s) => s.trim());
      const metadata =
        /^## (\d+)\. (.+)\n+原题页码 ([\d–]+)\n先读小节\n([\s\S]+)$/.exec(
          header,
        );
      if (
        !metadata ||
        Number(metadata[1]) !== index + 1 ||
        extra.length ||
        !prompt ||
        !hint ||
        !solution ||
        !challenge ||
        !answer
      )
        throw Error("作业 " + book + " 第 " + (index + 1) + " 题格式有误");
      const number = Number(metadata[1]);
      return {
        book,
        number,
        title: metadata[2],
        pages: metadata[3],
        readings: metadata[4].split("\n").map(readingLink),
        prompt,
        hint,
        solution,
        challenge,
        answer,
        href: "#homework/" + book + "/" + number,
      };
    });
}

export const workbooks = [
  {
    title: "线性代数与矩阵求导",
    outcome: "能从矩阵构造换基变换，计算导数，并写出正定性在证明中的作用。",
    questions: questions(1, hw1),
  },
  {
    title: "概率、估计与反向传播",
    outcome:
      "能从抽样方式推导均值和方差，标出独立性用在哪一步，并沿计算图求出每层梯度。",
    questions: questions(2, hw2),
  },
  {
    title: "优化算法与收敛证明",
    outcome:
      "能把更新式写成递推，给出步长范围，区分距离、损失、梯度范数与均方误差的界。",
    questions: questions(3, hw3),
  },
];
export const exercises = workbooks.flatMap((w) => w.questions);
export type Exercise = (typeof exercises)[number];
