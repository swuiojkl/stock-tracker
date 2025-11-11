// 交易记录数据管理
class TransactionManager {
    constructor() {
        this.transactions = [];
        this.useDatabase = supabase !== null && SUPABASE_CONFIG.url !== 'YOUR_SUPABASE_URL';
        this.init();
    }

    async init() {
        // 设置默认日期为今天
        const dateInput = document.getElementById('date');
        if (dateInput) {
            dateInput.value = new Date().toISOString().split('T')[0];
        }

        // 绑定市场类型变化事件
        const marketTypeSelect = document.getElementById('marketType');
        if (marketTypeSelect) {
            marketTypeSelect.addEventListener('change', () => this.updatePriceUnit());
            this.updatePriceUnit();
        }

        // 绑定表单提交事件
        const form = document.getElementById('transactionForm');
        if (form) {
            form.addEventListener('submit', (e) => this.handleFormSubmit(e));
        }

        // 绑定搜索事件
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => this.filterTransactions(e.target.value));
        }

        // 绑定清空按钮
        const clearBtn = document.getElementById('clearAllBtn');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => this.clearAllTransactions());
        }

        // 加载数据
        await this.loadTransactions();
        // 初始渲染
        this.render();
    }

    updatePriceUnit() {
        const marketTypeSelect = document.getElementById('marketType');
        const priceUnit = document.getElementById('priceUnit');
        if (marketTypeSelect && priceUnit) {
            const marketType = marketTypeSelect.value;
            priceUnit.textContent = marketType === '美股' ? '（美元）' : '（元）';
        }
    }

    async loadTransactions() {
        if (this.useDatabase) {
            try {
                const { data, error } = await supabase
                    .from('transactions')
                    .select('*')
                    .order('date', { ascending: false });
                
                if (error) {
                    console.error('加载数据失败:', error);
                    // 如果数据库加载失败，回退到localStorage
                    const stored = localStorage.getItem('stockTransactions');
                    this.transactions = stored ? JSON.parse(stored) : [];
                    return;
                }
                
                this.transactions = data || [];
            } catch (error) {
                console.error('加载数据出错:', error);
                const stored = localStorage.getItem('stockTransactions');
                this.transactions = stored ? JSON.parse(stored) : [];
            }
        } else {
            // 使用localStorage作为后备
            const stored = localStorage.getItem('stockTransactions');
            this.transactions = stored ? JSON.parse(stored) : [];
        }
    }

    async saveTransactions() {
        if (this.useDatabase) {
            // 数据库模式下，不需要批量保存，每次操作都会直接写入数据库
            return;
        } else {
            localStorage.setItem('stockTransactions', JSON.stringify(this.transactions));
        }
    }

    async handleFormSubmit(e) {
        e.preventDefault();

        const marketType = document.getElementById('marketType').value;
        const transaction = {
            id: Date.now(),
            market_type: marketType,
            stock_code: document.getElementById('stockCode').value.trim().toUpperCase(),
            type: document.getElementById('transactionType').value,
            quantity: parseInt(document.getElementById('quantity').value),
            price: parseFloat(document.getElementById('price').value),
            date: document.getElementById('date').value,
            notes: document.getElementById('notes').value.trim(),
            fee: 9.99 // 每笔交易费用
        };

        if (this.useDatabase) {
            try {
                const { data, error } = await supabase
                    .from('transactions')
                    .insert([transaction])
                    .select();
                
                if (error) {
                    alert('添加交易失败: ' + error.message);
                    return;
                }
                
                // 重新加载数据
                await this.loadTransactions();
            } catch (error) {
                alert('添加交易出错: ' + error.message);
                return;
            }
        } else {
            // 兼容旧格式字段名
            const oldFormatTransaction = {
                id: transaction.id,
                marketType: transaction.market_type,
                stockCode: transaction.stock_code,
                type: transaction.type,
                quantity: transaction.quantity,
                price: transaction.price,
                date: transaction.date,
                notes: transaction.notes,
                fee: transaction.fee
            };
            this.transactions.push(oldFormatTransaction);
            this.transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
            await this.saveTransactions();
        }

        this.render();

        // 重置表单
        e.target.reset();
        document.getElementById('date').value = new Date().toISOString().split('T')[0];
        document.getElementById('marketType').value = '美股';
        this.updatePriceUnit();
    }

    async deleteTransaction(id) {
        if (confirm('确定要删除这条交易记录吗？')) {
            if (this.useDatabase) {
                try {
                    const { error } = await supabase
                        .from('transactions')
                        .delete()
                        .eq('id', id);
                    
                    if (error) {
                        alert('删除失败: ' + error.message);
                        return;
                    }
                    
                    await this.loadTransactions();
                } catch (error) {
                    alert('删除出错: ' + error.message);
                    return;
                }
            } else {
                this.transactions = this.transactions.filter(t => t.id !== id);
                await this.saveTransactions();
            }
            this.render();
        }
    }

    async clearAllTransactions() {
        if (confirm('确定要清空所有交易记录吗？此操作不可恢复！')) {
            if (this.useDatabase) {
                try {
                    const { error } = await supabase
                        .from('transactions')
                        .delete()
                        .neq('id', 0); // 删除所有记录
                    
                    if (error) {
                        alert('清空失败: ' + error.message);
                        return;
                    }
                    
                    await this.loadTransactions();
                } catch (error) {
                    alert('清空出错: ' + error.message);
                    return;
                }
            } else {
                this.transactions = [];
                await this.saveTransactions();
            }
            this.render();
        }
    }

    filterTransactions(searchTerm) {
        this.render(searchTerm.toLowerCase());
    }

    calculateStockProfitLoss(stockCode) {
        const stockTransactions = this.transactions.filter(t => 
            (t.stockCode || t.stock_code) === stockCode
        );
        let buyShares = 0;
        let buyCost = 0;
        let sellShares = 0;
        let sellRevenue = 0;
        let totalFees = 0; // 总交易费用

        stockTransactions.forEach(t => {
            const fee = t.fee || 9.99; // 兼容旧数据，默认9.99
            totalFees += fee;
            
            if (t.type === 'buy') {
                buyShares += t.quantity;
                buyCost += t.quantity * t.price + fee; // 买入成本包含交易费
            } else {
                sellShares += t.quantity;
                sellRevenue += t.quantity * t.price - fee; // 卖出收入扣除交易费
            }
        });

        const remainingShares = buyShares - sellShares;
        const avgBuyPrice = buyShares > 0 ? buyCost / buyShares : 0;
        // 已实现盈亏 = 卖出收入 - (卖出数量 * 平均买入成本)
        // 平均买入成本已包含交易费，卖出收入已扣除交易费
        const realizedProfit = sellShares > 0 && buyShares > 0 
            ? sellRevenue - (sellShares * avgBuyPrice) 
            : 0;
        const totalProfit = realizedProfit; // 总盈亏（已扣除所有交易费用）

        return {
            buyShares,
            sellShares,
            remainingShares,
            avgBuyPrice,
            buyCost,
            sellRevenue,
            realizedProfit,
            totalProfit,
            totalFees
        };
    }

    calculateTotalProfitLoss() {
        const stockCodes = [...new Set(this.transactions.map(t => t.stockCode || t.stock_code))];
        let totalProfitA = 0; // A股总盈亏
        let totalProfitUS = 0; // 美股总盈亏

        stockCodes.forEach(code => {
            const stats = this.calculateStockProfitLoss(code);
            const marketType = this.getMarketTypeForStock(code);
            if (marketType === '美股') {
                totalProfitUS += stats.totalProfit;
            } else {
                totalProfitA += stats.totalProfit;
            }
        });

        return {
            totalA: totalProfitA,
            totalUS: totalProfitUS,
            total: totalProfitA + totalProfitUS
        };
    }

    formatCurrency(amount, marketType = 'A股') {
        const symbol = marketType === '美股' ? '$' : '¥';
        return `${symbol}${amount.toFixed(2)}`;
    }

    getMarketTypeForStock(stockCode) {
        // 从交易记录中查找该股票的市场类型
        const transaction = this.transactions.find(t => 
            (t.stockCode || t.stock_code) === stockCode
        );
        return transaction ? (transaction.marketType || transaction.market_type) : 'A股';
    }

    render(searchTerm = '') {
        // 过滤交易记录
        let filteredTransactions = this.transactions;
        if (searchTerm) {
            filteredTransactions = this.transactions.filter(t => {
                const code = (t.stockCode || t.stock_code || '').toLowerCase();
                return code.includes(searchTerm);
            });
        }

        // 渲染交易记录列表
        this.renderTransactions(filteredTransactions);

        // 渲染持仓统计
        this.renderStockSummary();

        // 更新总览
        this.updateSummary();
    }

    renderTransactions(transactions) {
        const container = document.getElementById('transactionsContainer');
        if (!container) return;

        if (transactions.length === 0) {
            container.innerHTML = '<p class="empty-message">暂无交易记录，请添加第一条交易</p>';
            return;
        }

        container.innerHTML = transactions.map(t => {
            const amount = t.quantity * t.price;
            const fee = t.fee || 9.99; // 兼容旧数据
            const typeText = t.type === 'buy' ? '买入' : '卖出';
            const typeClass = t.type === 'buy' ? 'buy' : 'sell';
            const amountClass = t.type === 'buy' ? 'negative' : 'positive';
            const marketType = t.marketType || t.market_type || 'A股';
            const stockCode = t.stockCode || t.stock_code;
            const marketBadge = marketType === '美股' ? '<span style="background: #3b82f6; color: white; padding: 2px 8px; border-radius: 4px; font-size: 0.8em; margin-left: 8px;">美股</span>' : '';
            const totalAmount = t.type === 'buy' ? amount + fee : amount - fee;

            return `
                <div class="transaction-item ${typeClass}">
                    <div class="transaction-info">
                        <strong>${stockCode}${marketBadge}</strong>
                        <span>${typeText} | ${t.date}</span>
                    </div>
                    <div class="transaction-info">
                        <span>数量: ${t.quantity} 股</span>
                        <span>价格: ${this.formatCurrency(t.price, marketType)}</span>
                    </div>
                    <div class="transaction-info">
                        <span>交易费: ${this.formatCurrency(fee, marketType)}</span>
                        <span>总额: ${this.formatCurrency(Math.abs(totalAmount), marketType)}</span>
                    </div>
                    <div class="transaction-amount ${amountClass}">
                        ${t.type === 'buy' ? '-' : '+'}${this.formatCurrency(totalAmount, marketType)}
                    </div>
                    ${t.notes ? `<div class="transaction-info"><span>备注: ${t.notes}</span></div>` : ''}
                    <button class="delete-btn" onclick="transactionManager.deleteTransaction(${t.id})">删除</button>
                </div>
            `;
        }).join('');
    }

    renderStockSummary() {
        const container = document.getElementById('stockSummaryContainer');
        if (!container) return;

        const stockCodes = [...new Set(this.transactions.map(t => t.stockCode))];
        
        if (stockCodes.length === 0) {
            container.innerHTML = '<p class="empty-message">暂无持仓统计</p>';
            return;
        }

        container.innerHTML = stockCodes.map(code => {
            const marketType = this.getMarketTypeForStock(code);
            const stats = this.calculateStockProfitLoss(code);
            const profitClass = stats.totalProfit >= 0 ? 'positive' : 'negative';
            const marketBadge = marketType === '美股' ? '<span style="background: #3b82f6; color: white; padding: 2px 8px; border-radius: 4px; font-size: 0.8em; margin-left: 8px;">美股</span>' : '';

            return `
                <div class="stock-card">
                    <div class="stock-header">
                        <div class="stock-code">${code || ''}${marketBadge}</div>
                    </div>
                    <div class="stock-stats">
                        <div class="stock-stat">
                            <span class="stock-stat-label">买入数量:</span>
                            <span class="stock-stat-value">${stats.buyShares} 股</span>
                        </div>
                        <div class="stock-stat">
                            <span class="stock-stat-label">卖出数量:</span>
                            <span class="stock-stat-value">${stats.sellShares} 股</span>
                        </div>
                        <div class="stock-stat">
                            <span class="stock-stat-label">持仓数量:</span>
                            <span class="stock-stat-value">${stats.remainingShares} 股</span>
                        </div>
                        <div class="stock-stat">
                            <span class="stock-stat-label">平均成本:</span>
                            <span class="stock-stat-value">${this.formatCurrency(stats.avgBuyPrice, marketType)}</span>
                        </div>
                        <div class="stock-stat">
                            <span class="stock-stat-label">总交易费:</span>
                            <span class="stock-stat-value">${this.formatCurrency(stats.totalFees, marketType)}</span>
                        </div>
                    </div>
                    <div class="stock-profit ${profitClass}">
                        ${stats.totalProfit >= 0 ? '+' : ''}${this.formatCurrency(stats.totalProfit, marketType)}
                    </div>
                </div>
            `;
        }).join('');
    }

    updateSummary() {
        const profitData = this.calculateTotalProfitLoss();
        const totalTransactions = this.transactions.length;

        const profitElement = document.getElementById('totalProfitLoss');
        if (profitElement) {
            // 显示总盈亏，如果有A股和美股，分别显示
            let displayText = '';
            if (profitData.totalA !== 0 && profitData.totalUS !== 0) {
                displayText = `A股: ${this.formatCurrency(profitData.totalA)} | 美股: ${this.formatCurrency(profitData.totalUS, '美股')}`;
            } else if (profitData.totalUS !== 0) {
                displayText = this.formatCurrency(profitData.total, '美股');
            } else {
                displayText = this.formatCurrency(profitData.total);
            }
            profitElement.textContent = displayText;
            profitElement.className = `value ${profitData.total >= 0 ? 'positive' : 'negative'}`;
        }

        const transactionsElement = document.getElementById('totalTransactions');
        if (transactionsElement) {
            transactionsElement.textContent = totalTransactions;
        }
    }
}

// 初始化应用
const transactionManager = new TransactionManager();

