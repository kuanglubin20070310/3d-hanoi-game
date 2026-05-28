// 汉诺塔游戏类 - 封装所有逻辑
class HanoiGame {
  constructor() {
    // 游戏状态（核心：数组表示柱子的磁盘栈）
    this.gameState = {
      disksCount: 5,
      pegs: [[], [], []], // 三个柱子：peg0(A), peg1(B), peg2(C)
      moves: 0,
      isAutoSolving: false,
      selectedPegIndex: null, // 选中的柱子索引
      selectedDiskSize: null, // 选中的磁盘大小
      gameWon: false
    };

    // DOM 元素缓存
    this.elements = {
      diskCountInput: document.getElementById('diskCount'),
      diskSlider: document.getElementById('diskSlider'),
      movesCounter: document.getElementById('moves'),
      resetBtn: document.getElementById('resetBtn'),
      autoSolveBtn: document.getElementById('autoSolveBtn'),
      warning: document.getElementById('warning'),
      victory: document.getElementById('victory'),
      pegContainers: document.querySelectorAll('.peg-container'),
      diskStacks: document.querySelectorAll('.disk-stack')
    };

    // 初始化
    this.init();
    // 绑定事件
    this.bindEvents();
  }

  // 初始化游戏（重置状态 + 渲染）
  init(disksCount = this.gameState.disksCount) {
    // 重置状态
    this.gameState = {
      ...this.gameState,
      disksCount: disksCount,
      pegs: Array.from({ length: 3 }, (_, i) => i === 0 
        ? Array.from({ length: disksCount }, (_, j) => disksCount - j) // 初始磁盘栈：[5,4,3,2,1]
        : []),
      moves: 0,
      isAutoSolving: false,
      selectedPegIndex: null,
      selectedDiskSize: null,
      gameWon: false
    };

    // 更新 UI
    this.elements.diskCountInput.value = disksCount;
    this.elements.diskSlider.value = disksCount;
    this.elements.movesCounter.textContent = 0;
    this.elements.warning.classList.add('hidden');
    this.elements.victory.classList.add('hidden');
    this.elements.autoSolveBtn.disabled = false;
    this.elements.resetBtn.disabled = false;

    // 渲染磁盘
    this.renderDisks();
  }

  // 渲染所有磁盘（核心：forEach 遍历数组生成 DOM）
  renderDisks() {
    // 清空所有磁盘
    this.elements.diskStacks.forEach(stack => stack.innerHTML = '');

    // 遍历每个柱子，渲染磁盘
    this.gameState.pegs.forEach((peg, pegIndex) => {
      const stack = this.elements.diskStacks[pegIndex];
      peg.forEach(diskSize => {
        const disk = document.createElement('div');
        disk.className = 'disk';
        disk.dataset.size = diskSize;
        disk.dataset.pegIndex = pegIndex;

        // 磁盘宽度：最小60px，最大180px（按大小比例）
        const minWidth = 60;
        const maxWidth = 180;
        const width = minWidth + ((diskSize - 1) / (this.gameState.disksCount - 1)) * (maxWidth - minWidth);
        disk.style.width = `${width}px`;

        // 磁盘彩虹色（按大小分配）
        const colors = [
          '#ef4444', '#f97316', '#eab308', '#22c55e', 
          '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899'
        ];
        disk.style.background = `linear-gradient(90deg, ${colors[diskSize-1]}80, ${colors[diskSize-1]})`;

        stack.appendChild(disk);
      });
    });
  }

  // 验证移动是否合法：fromPeg → toPeg
  isValidMove(fromPegIndex, toPegIndex) {
    const fromPeg = this.gameState.pegs[fromPegIndex];
    const toPeg = this.gameState.pegs[toPegIndex];

    // 空柱子不能移动
    if (fromPeg.length === 0) return false;
    // 目标柱子为空 → 合法
    if (toPeg.length === 0) return true;
    // 源磁盘 < 目标顶部磁盘 → 合法
    return fromPeg[fromPeg.length - 1] < toPeg[toPeg.length - 1];
  }

  // 执行移动（更新数组 + 渲染 + 计数）
  executeMove(fromPegIndex, toPegIndex) {
    if (!this.isValidMove(fromPegIndex, toPegIndex)) {
      this.showWarning();
      return false;
    }

    // 数组操作：pop（移出） + push（移入）
    const disk = this.gameState.pegs[fromPegIndex].pop();
    this.gameState.pegs[toPegIndex].push(disk);

    // 更新移动次数
    this.gameState.moves++;
    this.elements.movesCounter.textContent = this.gameState.moves;

    // 重新渲染
    this.renderDisks();

    // 检查胜利
    this.checkWin();

    return true;
  }

  // 检查是否胜利（所有磁盘移到第三个柱子）
  checkWin() {
    const targetPeg = this.gameState.pegs[2];
    if (targetPeg.length === this.gameState.disksCount) {
      this.gameState.gameWon = true;
      this.elements.victory.classList.remove('hidden');
      this.elements.autoSolveBtn.disabled = true;
      this.elements.resetBtn.textContent = '🔄 重新开始';
    }
  }

  // 显示警告（3秒后隐藏）
  showWarning() {
    this.elements.warning.classList.remove('hidden');
    setTimeout(() => {
      this.elements.warning.classList.add('hidden');
    }, 3000);
  }

  // 自动求解（递归算法 + setTimeout 实现分步动画）
  async autoSolve() {
    this.gameState.isAutoSolving = true;
    this.elements.autoSolveBtn.disabled = true;
    this.elements.resetBtn.disabled = true;
    this.elements.diskCountInput.disabled = true;
    this.elements.diskSlider.disabled = true;

    // 递归汉诺塔求解函数
    const solve = async (n, from, to, aux) => {
      if (n === 0 || this.gameState.isAutoSolving === false) return;
      
      await solve(n - 1, from, aux, to);
      
      // 延迟执行移动（模拟动画）
      await new Promise(resolve => {
        setTimeout(() => {
          this.executeMove(from, to);
          resolve();
        }, 800);
      });
      
      await solve(n - 1, aux, to, from);
    };

    // 执行求解
    await solve(this.gameState.disksCount, 0, 2, 1);

    // 求解完成
    this.gameState.isAutoSolving = false;
    this.elements.autoSolveBtn.disabled = false;
    this.elements.resetBtn.disabled = false;
    this.elements.diskCountInput.disabled = false;
    this.elements.diskSlider.disabled = false;
  }

  // 绑定所有事件
  bindEvents() {
    // 磁盘数量输入/滑块联动
    this.elements.diskCountInput.addEventListener('change', (e) => {
      const count = Math.max(3, Math.min(8, parseInt(e.target.value) || 3));
      this.elements.diskSlider.value = count;
      this.init(count);
    });

    this.elements.diskSlider.addEventListener('input', (e) => {
      const count = parseInt(e.target.value);
      this.elements.diskCountInput.value = count;
      this.init(count);
    });

    // 重置按钮
    this.elements.resetBtn.addEventListener('click', () => {
      this.init(this.gameState.disksCount);
    });

    // 自动求解按钮
    this.elements.autoSolveBtn.addEventListener('click', () => {
      if (this.gameState.gameWon) this.init(this.gameState.disksCount);
      this.autoSolve();
    });

    // 柱子点击事件（选择/放置磁盘）
    this.elements.pegContainers.forEach(container => {
      container.addEventListener('click', (e) => {
        // 自动求解时禁用点击
        if (this.gameState.isAutoSolving || this.gameState.gameWon) return;

        const pegIndex = parseInt(container.dataset.pegIndex);
        const currentPeg = this.gameState.pegs[pegIndex];

        // 1. 未选中任何磁盘 → 选择当前柱子的顶部磁盘
        if (this.gameState.selectedPegIndex === null) {
          if (currentPeg.length === 0) {
            this.showWarning();
            return;
          }
          this.gameState.selectedPegIndex = pegIndex;
          this.gameState.selectedDiskSize = currentPeg[currentPeg.length - 1];
          // 高亮选中的磁盘
          const diskStack = container.querySelector('.disk-stack');
          const topDisk = diskStack.lastChild;
          if (topDisk) topDisk.classList.add('selected');
        } 
        // 2. 已选中磁盘 → 尝试放置到当前柱子
        else {
          const fromPegIndex = this.gameState.selectedPegIndex;
          // 不能放到同一柱子
          if (fromPegIndex === pegIndex) {
            this.gameState.selectedPegIndex = null;
            this.gameState.selectedDiskSize = null;
            this.renderDisks(); // 取消高亮
            return;
          }
          // 执行移动
          const moveSuccess = this.executeMove(fromPegIndex, pegIndex);
          // 重置选中状态
          this.gameState.selectedPegIndex = null;
          this.gameState.selectedDiskSize = null;
          if (!moveSuccess) this.showWarning();
        }
      });
    });
  }
}

// 页面加载后初始化游戏
document.addEventListener('DOMContentLoaded', () => {
  new HanoiGame();
});