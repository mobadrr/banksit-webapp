'use strict';

/////////////////////////////////////////////////
/////////////////////////////////////////////////
// BANKIST APP

// Data
const account1 = {
  owner: 'badr mohamed',
  movements: [200, 450, -400, 3000, -650, -130, 70, 1300],
  interestRate: 1.2, // %
  pin: 1111,
  type: 'premiun',
};

const account2 = {
  owner: 'Jessica Davis',
  movements: [5000, 3400, -150, -790, -3210, -1000, 8500, -30],
  interestRate: 1.5,
  pin: 2222,
  type: 'standard',
};

const account3 = {
  owner: 'Steven Thomas Williams',
  movements: [200, -200, 340, -300, -20, 50, 400, -460],
  interestRate: 0.7,
  pin: 3333,
  type: 'premiun',
};

const account4 = {
  owner: 'Sarah Smith',
  movements: [430, 1000, 700, 50, 90],
  interestRate: 1,
  pin: 4444,
  type: 'basic',
};

const movements = [200, 450, -400, 3000, -650, -130, 70, 1300];
const accounts = [account1, account2, account3, account4];

// Elements
const labelWelcome = document.querySelector('.welcome');
const labelDate = document.querySelector('.date');
const labelBalance = document.querySelector('.balance__value');
const labelSumIn = document.querySelector('.summary__value--in');
const labelSumOut = document.querySelector('.summary__value--out');
const labelSumInterest = document.querySelector('.summary__value--interest');
const labelTimer = document.querySelector('.timer');

const containerApp = document.querySelector('.app');
const containerMovements = document.querySelector('.movements');

const btnLogin = document.querySelector('.login__btn');
const btnTransfer = document.querySelector('.form__btn--transfer');
const btnLoan = document.querySelector('.form__btn--loan');
const btnClose = document.querySelector('.form__btn--close');
const btnSort = document.querySelector('.btn--sort');

const inputLoginUsername = document.querySelector('.login__input--user');
const inputLoginPin = document.querySelector('.login__input--pin');
const inputTransferTo = document.querySelector('.form__input--to');
const inputTransferAmount = document.querySelector('.form__input--amount');
const inputLoanAmount = document.querySelector('.form__input--loan-amount');
const inputCloseUsername = document.querySelector('.form__input--user');
const inputClosePin = document.querySelector('.form__input--pin');

/////////////////////////////////////////////////
/////////////////////////////////////////////////
// LECTURES

const deposits = mov => mov > 0;
const withdrawals = mov => mov < 0;
const currencies = new Map([
  ['USD', 'United States dollar'],
  ['EUR', 'Euro'],
  ['GBP', 'Pound sterling'],
]);
// display all movements in the movements contaier

const displayMovements = function (movements, sort = false) {
  containerMovements.innerHTML = '';

  const movs = sort ? movements.slice().sort((a, b) => a - b) : movements;

  movs.forEach(function (mov, i) {
    const type = mov > 0 ? 'deposit' : 'withdrawal';
    const html = ` <div class="movements__row">
                 <div class="movements__type movements__type--${type}"> ${i + 1} ${type}  </div>
                  <div class="movements__value">${mov}€</div>
                  </div>`;
    containerMovements.insertAdjacentHTML('afterbegin', html);
  });
};
let sorted = false;
btnSort.addEventListener('click', function (e) {
  e.preventDefault();
  displayMovements(currentAccount.movements, !sorted);
  sorted = !sorted;
});

//calculate and display the account balance based on movements
const calcDisplayBalance = function (acc) {
  acc.balance = acc.movements.reduce((acc, mov) => acc + mov, 0);
  labelBalance.textContent = `${acc.balance}€`;
};

// calculate and display the account summary
const calcDisplaySummary = function (acc) {
  const incomes = acc.movements
    .filter(deposits) //extract deposits
    .reduce((acc, mov) => acc + mov, 0); //add deposits
  labelSumIn.textContent = `${incomes}€`;
  const outcomes = acc.movements
    .filter(withdrawals) //extrat withdrawals
    .reduce((acc, mov) => acc + mov, 0); // add withdrawals
  labelSumOut.textContent = `${Math.abs(outcomes)}€ `;
  // calculate interests based on conditions
  const interest = acc.movements
    .filter(deposits)
    .map(deposit => (deposit * acc.interestRate) / 100)
    .filter(int => int > 1)

    .reduce((acc, int) => acc + int, 0);
  labelSumInterest.textContent = `${interest}€`;
};

//create usernames from owners property in objects
const createusernames = function (accounts) {
  accounts.forEach(function (account) {
    account.username = account.owner
      .split(' ')
      .map(value => value[0].toLowerCase())
      .join('');
  });
};
createusernames(accounts);

// update the ui after account data changes
const updateUI = function (acc) {
  displayMovements(acc.movements);

  calcDisplayBalance(acc);

  calcDisplaySummary(acc);
};

//attaching login function to login button
let currentAccount;
btnLogin.addEventListener('click', function (e) {
  e.preventDefault();
  currentAccount = accounts.find(
    // determine which account is the current account baesd on username
    acc => acc.username === inputLoginUsername.value,
  );

  //check if pin is correct to display account info
  if (currentAccount?.pin === Number(inputLoginPin.value)) {
    //to display only the firstname of account
    labelWelcome.textContent = `welcome back ${currentAccount.owner.split(' ')[0]}`;

    //changing css style to display info
    containerApp.style.opacity = 1;
    //deleting username and pin label after logging in
    inputLoginUsername.value = inputLoginPin.value = '';
    //releasing focus from fileds
    inputLoginPin.blur();
    updateUI(currentAccount);
  }
});

//attatching transfer function to transfer button
btnTransfer.addEventListener('click', function (e) {
  //calcuating transfer ammount

  const amount = Number(inputTransferAmount.value);
  e.preventDefault();
  //getting the reciever account
  const receiverAcc = accounts.find(
    acc => acc.username === inputTransferTo.value,
  );
  inputTransferAmount.blur();
  inputTransferAmount.value = inputTransferTo.value = '';
  if (
    //setting conditions to do the transfer
    amount > 0 &&
    receiverAcc &&
    amount <= currentAccount.balance &&
    // making sure that the reciveraccount is different than transfer account
    receiverAcc?.username !== currentAccount.username
  ) {
    // push negative ammount to senderaccount
    currentAccount.movements.push(-amount);
    // push positive ammount to reciver accont
    receiverAcc.movements.push(amount);
    updateUI(currentAccount);
  }
});

//request loan operation
btnLoan.addEventListener('click', function (e) {
  e.preventDefault();
  //store loan amount from user input
  const loan = Number(inputLoanAmount.value);
  //applying conditions to request loan
  if (loan > 0 && currentAccount.movements.some(mov => mov >= loan * 0.1)) {
    //push loan as a diposit
    currentAccount.movements.push(loan);
    //update UI with new calculatuins
    updateUI(currentAccount);
  } else {
    alert('loan request denied');
  }
  inputLoanAmount.value = '';
});

// close account function
btnClose.addEventListener('click', function (e) {
  e.preventDefault();

  if (
    currentAccount.username === inputCloseUsername.value &&
    currentAccount.pin === Number(inputClosePin.value)
  ) {
    const index = accounts.findIndex(
      //find index of account to delete from accounts array
      acc => acc.username === currentAccount.username,
    );
    // splice to mutate array and remove the account
    accounts.splice(index, 1);
    containerApp.style.opacity = 0;
    inputCloseUsername.value = inputClosePin.value = '';
    //updating the weclome sentense
    labelWelcome.textContent = `Log in to get started`;
  }
});

//shift focus to pin label after writing the username
inputLoginUsername.addEventListener('keydown', function (e) {
  if (e.key === 'Enter') {
    inputLoginPin.focus();
  }
});
