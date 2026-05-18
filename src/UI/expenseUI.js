import { DOMHelpers } from "./DOMHelpers";
import { showSuccessToast , showErrorToast } from "../utils/toastUtils";

export class ExpenseUI {
    constructor(userService,expenseService) {
        this.userService = userService;
        this.expenseService = expenseService;

        this.initializeElements();
        this.bindEvents();
        this.initializeSelectBox();
    }

    //initialize all the UI elements

    initializeElements() {
        this.elements = {
            addUserForm : DOMHelpers.getElementById("addUserForm"),
            userInput : DOMHelpers.getElementById("userInput"),
            expenseUserInput : DOMHelpers.getElementById("expenseUserInput"),
            addExpenseForm : DOMHelpers.getElementById("addExpenseForm"),
            expenseAmountInput : DOMHelpers.getElementById("expenseAmountInput"),
            expenseReasonInput : DOMHelpers.getElementById("expenseReasonInput"),
            paymentList : DOMHelpers.getElementById('payment-list'),
            simplifyBtn : DOMHelpers.getElementById("simplifyBtn"),
            resultArea : DOMHelpers.getElementById('resultArea'),

        }
    }

    //bind events

    bindEvents() {
        this.elements.addUserForm.addEventListener('submit',(e) => {
            this.handleAddUser(e);  
        })
        this.elements.addExpenseForm.addEventListener('submit',(e) => {
            this.handleAddExpense(e);
        })
        this.elements.simplifyBtn.addEventListener('click',() => {
            this.handleSimplify();
        })
    }

    handleAddUser(e){
        e.preventDefault();

        try {
            //Get the username provided by the user
            const name = this.elements.userInput.value.trim();
            //Check if user name is given
            if(!name) {
                throw new Error("User name is mandatory");
            }
            //Use the user service to add the User
            const user = this.userService.addUser(name);
            //Add the user to the expense selectBox 
            this.addUserToSelect(user.name);
            //Reset the form
            this.elements.addUserForm.reset();

            showSuccessToast(`User ${user.name} added`);
            //console.log(`All users ${this.userService.getUserCount()} added`);
        }catch (err) {
            console.error('Error adding User : ',err)
            showErrorToast(err.message);
        }
    }


    //Initialize select box

    initializeSelectBox() {
        const defaultOption = DOMHelpers.createOption("Select User" , "")
        this.elements.expenseUserInput.add(defaultOption);
    }

    addUserToSelect(userName) {
        const option = DOMHelpers.createOption(userName , userName);
        this.elements.expenseUserInput.add(option)
    }

    handleAddExpense(e) {
        e.preventDefault();

        try {
            const paidBy = this.elements.expenseUserInput.value.trim();
            const amount = this.elements.expenseAmountInput.valueAsNumber;
            const description = this.elements.expenseReasonInput.value.trim() || "No description";

            if(!paidBy) {
                throw new Error("Please select a user");
            }
            if(!amount || amount <= 0) {
                throw new Error("Please enter an amount greater than zero")
            }

            const expense = this.expenseService.addExpense(paidBy,amount,description);

            //Render the expenses
            this.renderExpense(expense);
            //Reset the form 
            this.elements.expenseAmountInput.value = "";
            this.elements.expenseReasonInput.value = "";
            //Show toast
            showSuccessToast(`Expense ${amount} added by ${paidBy}`);
        }catch(err) {
            console.error("Error adding expense : ",err);
            showErrorToast(err.message);
        }
    }

    handleSimplify() {
        try {
            const results = this.expenseService.simplifyExpenses();
            this.displayResults(results);
        }catch (err) {
            console.error("Error adding expense : ",err);
            showErrorToast(err.message);
        }
    }

    renderExpense(expense) {

        const text = expense.description !== "No description"
        ?
        `${expense.paidBy} paid ${expense.amount} for ${expense.description}`
        :
        `${expense.paidBy} paid ${expense.amount}`;

        const listItem = DOMHelpers.createListItem(text,"expense-item");

        this.elements.paymentList.appendChild(listItem);
    }

    displayResults(results) {
        console.log(results);

        DOMHelpers.clearElement(this.elements.resultArea);

        if(results.length === 0){
            const noResultsItem = DOMHelpers.createListItem("All expenses are settled" , "no-results");
            this.elements.resultArea.appendChild(noResultsItem);
            return;
        }
        DOMHelpers.appendFragment(this.elements.resultArea,results,(result) => {
            return DOMHelpers.createListItem(result,"settlement-item")
        })
    }

}







