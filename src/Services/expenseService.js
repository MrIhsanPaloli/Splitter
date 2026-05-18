import {Expense} from '../models/Expense';

export class ExpenseServices {
    constructor(userService) {
        this.expenses = [];
        this.userService = userService;
    }

    addExpense(paidBy,amount,description) {
        if(!this.userService.hasUser(paidBy)){
            throw new Error("User does'nt exist");
        }
        const expense = new Expense(paidBy,amount,description);
        this.expenses.push(expense);
        return expense;
    }

    getAllExpenses() {
        return [...this.expenses];
    }

    getExpenseByUser(userName) {
        return this.expenses.filter(expense => expense.paidBy === userName);
    }

    clear() {
        this.expenses = [];
    }

    simplifyExpenses() {
        //Step 1 : Calculate what each person should pay

        //Step 2 : Figure out who owes money and who should receive money

        //Step 3 : Match People who owe money with people who should receive money

        const userCount = this.userService.getUserCount();

        if(userCount === 0){
            return [];
        }

        const net = {};
        const userName = this.userService.getUserNames();

        userName.forEach(name => {
            net[name] = 0;
        });

        this.expenses.forEach(expense => {
            const share = expense.amount/userCount;

            userName.forEach(name => {
                if(name === expense.paidBy) {
                    net[name] += (expense.amount - share)
                }else {
                    net[name] -= share;
                }
            });
        });
        return this.calculateSettlements(net);
    }
    calculateSettlements(net) {
        const results = [];
        
        const names = Object.keys(net).filter((name) => {
           return Math.abs(net[name]) > 0.01
        });

        names.sort((a,b) => net[a] - net[b]);

        let i = 0;
        let j = names.length - 1

        while(i < j) {
            const creditor = names[j];
            const debtor = names[i];
            const settlement = Math.min(-net[debtor], net[creditor]);

            if(settlement > 0.01) {
                net[debtor] += settlement;
                net[creditor] -= settlement;
                results.push(
                    `${debtor} owes ${creditor} ₹${settlement.toFixed(2)}`
                );
            }
            if(Math.abs(net[debtor]) < 0.01) i++;
            if(Math.abs(net[creditor]) < 0.01) j--;
        }
        return results;
    }
}