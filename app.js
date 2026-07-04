document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide Icons
    lucide.createIcons();

    // -----------------------------------------
    // Theme Toggle
    // -----------------------------------------
    const themeToggleBtn = document.getElementById('theme-toggle');
    const prefersDarkScheme = window.matchMedia('(prefers-color-scheme: dark)');
    
    // Check saved theme or system preference
    const currentTheme = localStorage.getItem('theme') || (prefersDarkScheme.matches ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', currentTheme);

    themeToggleBtn.addEventListener('click', () => {
        const theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    });

    // -----------------------------------------
    // Tab Navigation
    // -----------------------------------------
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabPanels = document.querySelectorAll('.tab-panel');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.getAttribute('data-tab');
            
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabPanels.forEach(panel => panel.classList.remove('active'));
            
            button.classList.add('active');
            document.getElementById(targetTab).classList.add('active');
        });
    });

    // Helper to format currency
    function formatWon(value) {
        if (isNaN(value) || value === null || value === undefined) return '0 원';
        return new Intl.NumberFormat('ko-KR').format(Math.round(value)) + ' 원';
    }

    // -----------------------------------------
    // 1. Unit Price Calculator
    // -----------------------------------------
    const prodAPrice = document.getElementById('prod-a-price');
    const prodAWeight = document.getElementById('prod-a-weight');
    const prodAUnit = document.getElementById('prod-a-unit');

    const prodBPrice = document.getElementById('prod-b-price');
    const prodBWeight = document.getElementById('prod-b-weight');
    const prodBUnit = document.getElementById('prod-b-unit');

    const unitPriceSummary = document.getElementById('unit-price-summary');
    const prodAUnitPriceText = document.getElementById('prod-a-unit-price');
    const prodBUnitPriceText = document.getElementById('prod-b-unit-price');
    const savingRow = document.getElementById('saving-row');
    const priceSavingPercent = document.getElementById('price-saving-percent');

    function calculateUnitPrice() {
        const pA = parseFloat(prodAPrice.value);
        const wA = parseFloat(prodAWeight.value);
        const uA = prodAUnit.value;

        const pB = parseFloat(prodBPrice.value);
        const wB = parseFloat(prodBWeight.value);
        const uB = prodBUnit.value;

        // Reset display if any main input is missing
        if (!pA || !wA || !pB || !wB) {
            unitPriceSummary.textContent = '가격을 입력해 주세요.';
            prodAUnitPriceText.textContent = '-';
            prodBUnitPriceText.textContent = '-';
            savingRow.style.display = 'none';
            return;
        }

        // Calculate price per unit (1g, 1ml, or 1ea)
        const unitA = pA / wA;
        const unitB = pB / wB;

        // Standardize output to 100 units for better readability (e.g. 100g, 100ml, or 10ea)
        const standardMultiplier = (uA === 'ea') ? 10 : 100;
        const unitLabel = (uA === 'ea') ? '10개' : `100${uA}`;

        const stdA = unitA * standardMultiplier;
        const stdB = unitB * standardMultiplier;

        prodAUnitPriceText.textContent = `${formatWon(stdA)} (${unitLabel}당)`;
        prodBUnitPriceText.textContent = `${formatWon(stdB)} (${unitLabel}당)`;

        if (Math.abs(stdA - stdB) < 0.01) {
            unitPriceSummary.textContent = '두 제품의 단위당 가격이 같습니다.';
            unitPriceSummary.className = 'result-highlight';
            savingRow.style.display = 'none';
        } else {
            const isACheaper = stdA < stdB;
            const cheaperProduct = isACheaper ? 'A' : 'B';
            const cheaperStd = isACheaper ? stdA : stdB;
            const expensiveStd = isACheaper ? stdB : stdA;
            
            const diffPercent = ((expensiveStd - cheaperStd) / expensiveStd) * 100;

            unitPriceSummary.textContent = `제품 ${cheaperProduct}가 더 저렴합니다!`;
            savingRow.style.display = 'flex';
            priceSavingPercent.textContent = `약 ${diffPercent.toFixed(1)}% 저렴`;
            priceSavingPercent.className = 'text-success';
        }
    }

    [prodAPrice, prodAWeight, prodAUnit, prodBPrice, prodBWeight, prodBUnit].forEach(el => {
        el.addEventListener('input', calculateUnitPrice);
    });

    // -----------------------------------------
    // 2. Discount Calculator
    // -----------------------------------------
    const originalPrice = document.getElementById('original-price');
    const discountRate = document.getElementById('discount-rate');
    const discountSlider = document.getElementById('discount-slider');
    const quickDiscountBtns = document.querySelectorAll('.quick-discount');

    const finalDiscountPrice = document.getElementById('final-discount-price');
    const originalPriceVal = document.getElementById('original-price-val');
    const discountedAmount = document.getElementById('discounted-amount');

    function calculateDiscount() {
        const price = parseFloat(originalPrice.value) || 0;
        const rate = parseFloat(discountRate.value) || 0;

        const discountAmt = price * (rate / 100);
        const finalPrice = price - discountAmt;

        finalDiscountPrice.textContent = formatWon(finalPrice);
        originalPriceVal.textContent = formatWon(price);
        discountedAmount.textContent = `-${formatWon(discountAmt)}`;
    }

    discountRate.addEventListener('input', () => {
        let val = parseFloat(discountRate.value);
        if (val > 100) val = 100;
        if (val < 0) val = 0;
        discountSlider.value = isNaN(val) ? 0 : val;
        calculateDiscount();
    });

    discountSlider.addEventListener('input', () => {
        discountRate.value = discountSlider.value;
        calculateDiscount();
    });

    originalPrice.addEventListener('input', calculateDiscount);

    quickDiscountBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const rate = btn.getAttribute('data-rate');
            discountRate.value = rate;
            discountSlider.value = rate;
            calculateDiscount();
        });
    });

    // -----------------------------------------
    // 3. Split Bill & Tip Calculator
    // -----------------------------------------
    const billAmount = document.getElementById('bill-amount');
    const peopleCount = document.getElementById('people-count');
    const tipPercent = document.getElementById('tip-percent');
    const tipSlider = document.getElementById('tip-slider');

    const splitPerPerson = document.getElementById('split-per-person');
    const totalWithTip = document.getElementById('total-with-tip');
    const tipAmountVal = document.getElementById('tip-amount-val');
    const splitTrimmed = document.getElementById('split-trimmed');

    function calculateSplitBill() {
        const bill = parseFloat(billAmount.value) || 0;
        const people = parseFloat(peopleCount.value) || 1;
        const tipPct = parseFloat(tipPercent.value) || 0;

        const validPeople = people < 1 ? 1 : people;

        const tipAmount = bill * (tipPct / 100);
        const total = bill + tipAmount;
        const perPerson = total / validPeople;

        // Truncate to nearest 100 Won (Korean Standard Dutch Pay custom)
        const trimmedPerPerson = Math.floor(perPerson / 100) * 100;

        splitPerPerson.textContent = formatWon(perPerson);
        totalWithTip.textContent = formatWon(total);
        tipAmountVal.textContent = formatWon(tipAmount);
        splitTrimmed.textContent = `${formatWon(trimmedPerPerson)} (100원 단위 절사)`;
    }

    tipPercent.addEventListener('input', () => {
        let val = parseFloat(tipPercent.value);
        if (val > 100) val = 100;
        if (val < 0) val = 0;
        tipSlider.value = isNaN(val) ? 0 : val;
        calculateSplitBill();
    });

    tipSlider.addEventListener('input', () => {
        tipPercent.value = tipSlider.value;
        calculateSplitBill();
    });

    billAmount.addEventListener('input', calculateSplitBill);
    peopleCount.addEventListener('input', calculateSplitBill);

    // -----------------------------------------
    // 4. Savings & Interest Calculator
    // -----------------------------------------
    const typeDeposit = document.getElementById('type-deposit');
    const typeSavings = document.getElementById('type-savings');
    const principalLabel = document.getElementById('principal-label');
    const interestPrincipal = document.getElementById('interest-principal');
    const interestRate = document.getElementById('interest-rate');
    const interestPeriod = document.getElementById('interest-period');

    const interestTotalReceive = document.getElementById('interest-total-receive');
    const interestTotalPrincipal = document.getElementById('interest-total-principal');
    const interestPreTax = document.getElementById('interest-pre-tax');
    const interestTaxText = document.getElementById('interest-tax');
    const interestAfterTaxText = document.getElementById('interest-after-tax');

    // Update label dynamically based on selected type
    typeDeposit.addEventListener('change', () => {
        principalLabel.textContent = '예치 금액 (원)';
        interestPrincipal.placeholder = '예: 10,000,000';
        calculateInterest();
    });

    typeSavings.addEventListener('change', () => {
        principalLabel.textContent = '월 납입 금액 (원)';
        interestPrincipal.placeholder = '예: 500,000';
        calculateInterest();
    });

    function calculateInterest() {
        const principal = parseFloat(interestPrincipal.value) || 0;
        const rate = parseFloat(interestRate.value) || 0;
        const months = parseFloat(interestPeriod.value) || 0;

        let totalPrincipal = 0;
        let preTaxInterest = 0;

        if (typeDeposit.checked) {
            // Deposit (정기예금 - 목돈 거치)
            totalPrincipal = principal;
            preTaxInterest = principal * (rate / 100) * (months / 12);
        } else {
            // Savings (정기적금 - 매월 납입)
            totalPrincipal = principal * months;
            // Interest accumulates on each monthly payment based on remaining months
            // formula: Monthly * (R / 12) * [ M * (M + 1) / 2 ]
            preTaxInterest = principal * (rate / 100 / 12) * ((months * (months + 1)) / 2);
        }

        const taxRate = 0.154; // General interest income tax rate in South Korea (15.4%)
        const tax = preTaxInterest * taxRate;
        const afterTaxInterest = preTaxInterest - tax;
        const totalReceive = totalPrincipal + afterTaxInterest;

        interestTotalReceive.textContent = formatWon(totalReceive);
        interestTotalPrincipal.textContent = formatWon(totalPrincipal);
        interestPreTax.textContent = formatWon(preTaxInterest);
        interestTaxText.textContent = `-${formatWon(tax)}`;
        interestAfterTaxText.textContent = formatWon(afterTaxInterest);
    }

    [interestPrincipal, interestRate, interestPeriod, typeDeposit, typeSavings].forEach(el => {
        el.addEventListener('input', calculateInterest);
    });
});
