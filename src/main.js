import { ExpenseUI } from './UI/expenseUI.js'
import { UserService } from './Services/userServicel.js'
import { ExpenseServices } from './Services/expenseService.js'

class ExpenseApp {
    constructor() {
        this.userService = new UserService();
        this.expenseServices = new ExpenseServices(this.userService);
        this.ui = null;
    }

    init() {
        try {
            this.ui = new ExpenseUI(this.userService,this.expenseServices);
            console.log('Splitter App initialized successfully')
        }catch (err) {
            console.error(`Failed to initialize the app : ${err}`);
        }
    }
}

let expenseApp;

document.addEventListener('DOMContentLoaded', () => {
    expenseApp = new ExpenseApp();
    expenseApp.init();
})

window.addEventListener('load',() => {
    if(!expenseApp) {
        expenseApp = new ExpenseApp();
        expenseApp.init();
    }
})