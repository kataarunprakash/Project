let tablesArr = [];
let foodItemsArr = [];
const addOrderForm = document.getElementById("addOrderForm");


const loader = async () => {
    const data = JSON.parse(localStorage.getItem(localDataVar));
    const token = data?.token;
    try {
        const res = await fetch(Paths?.getOrders + "in_progress", {
            headers: {
                'Authorization': token
            }
        });
        const response = await res.json();

        if (res.ok) {
            setData(response?.data);
            getTables();
            getItems();
        } else {
            showToast({ status: "warning", msg: response?.msg });
        }
    } catch (error) {   
        showToast({ status: "warning", msg: error?.message || "Something went wrong!" });
    }
}


const emptyBlock = document.getElementById("empty_block");
const nonEmptyBlock = document.getElementById("nonempty_block");

const setData = dataArr => {
    ordersArr = dataArr;
    if (dataArr.length === 0) {
        emptyBlock.classList.remove("d-none");
        nonEmptyBlock.classList.add("d-none");
        return;
    }
    emptyBlock.classList.add("d-none");
    nonEmptyBlock.classList.remove("d-none");
    const contentBlock = nonEmptyBlock.querySelector(".contentWrapper");
    contentBlock.innerHTML = "";
    dataArr.forEach(item => {
        const dateString = item?.order_time;
        const dateObject = new Date(dateString);

        const options = {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "numeric",
            // second: "numeric",
            // timeZoneName: "short"
        };

        const formattedDate = dateObject.toLocaleString("en-US", options);
        contentBlock.innerHTML += `<div class="col-lg-4 col-md-6">
        <div class="card">  
            <div class="card-body">
              <h5 class="card-title fw-normal"><span class="fw-medium">Table Name: </span>${item?.table_name}</h5>
              <p><strong>Waiter Name: </strong>${item?.waiter_name}</p>
              <p><strong>Ordered on: </strong>${formattedDate}</p>
              <p><strong>Status: </strong>${item?.status}</p>
              <div class="hstack justify-content-around mt-3 gap-3">
                <button onclick="setInfoModal(${item?.order_id})" data-bs-toggle="modal" data-bs-target="#orderInfoModal" class="btn btn-info text-white">Order details</button>
              </div>
            </div>
        </div>
    </div>`;
    });
}


const setInfoModal = id => {
    const currCard = ordersArr.find(card => parseInt(card?.order_id) === id);
    const modalBody = document.querySelector("#orderInfoModal .modal-body .card");
    const itemsDiv = document.querySelector("#orderInfoModal .modal-body .card .items");    
    for (const key in currCard) {
        if (currCard.hasOwnProperty(key)) {
            if (key === "items" && modalBody.querySelector(`.${key}`) && currCard[key].length !== 0) {
                itemsDiv.innerHTML = '';
                currCard[key].forEach(order => {
                    itemsDiv.innerHTML += `<li>
                        <p><strong>Item Name:</strong> <span class="item_name">${order?.item_name}</span></p>
                        <p><strong>Quantity:</strong> <span class="quantity">${order?.quantity}</span></p>
                        <p><strong>Sub Total:</strong> <span class="subtotal">${order?.subtotal}</span></p>                                
                        <p><strong>Status: </strong><span class="status">${order?.status}</span></p>
                    </li>`;
                }); 
            } else if (key === "order_time" && modalBody.querySelector(`.${key}`)) {
                const dateString = currCard[key];
                const dateObject = new Date(dateString);

                const options = {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                    hour: "numeric",
                    minute: "numeric",
                    // second: "numeric",
                    // timeZoneName: "short"
                };
                const formattedDate = dateObject.toLocaleString("en-US", options);
                modalBody.querySelector(`.${key}`).innerHTML = formattedDate;
            } else if (modalBody.querySelector(`.${key}`)) {
                modalBody.querySelector(`.${key}`).innerHTML = currCard[key];
            };
        }
    }
}


const loadForm = async () => {
    await getTables();
    await getItems();
}

const getTables = async () => {
    const data = JSON.parse(localStorage.getItem(localDataVar));
    const token = data?.token;
    try {
        const res = await fetch(Paths?.getTables, {
            headers: {
                'Authorization': token
            }
        });
        const response = await res.json();

        if (res.ok) {
            if (!areArraysEqual(tablesArr, response?.data)) {
                tablesArr = response?.data;
                setTables(response?.data);
            }
        } else {
            showToast({ status: "warning", msg: response?.msg });
        }
    } catch (error) {   
        showToast({ status: "warning", msg: error?.message || "Something went wrong!" });
    }
}

const setTables = tables => {   
    if (!addOrderForm) {
        return;
    } 
    const select = addOrderForm.querySelector("select[name='table_id']");
    select.innerHTML = '<option value="0" selected disabled>Select a table</option>';
    tables.forEach(table => {
        select.innerHTML += `<option value="${table?.table_id}">${table?.table_name}</option>`;
    });
}

const getItems = async () => {
    const data = JSON.parse(localStorage.getItem(localDataVar));
    const token = data?.token;
    try {
        const res = await fetch(Paths?.getFood, {
            headers: {
                'Authorization': token
            }
        });
        const response = await res.json();

        if (res.ok) {
            if (!areArraysEqual(foodItemsArr, response?.data)) {
                foodItemsArr = response?.data;
                setFoodItems(response?.data);
            }
        } else {
            showToast({ status: "warning", msg: response?.msg });
        }
    } catch (error) {   
        showToast({ status: "warning", msg: error?.message || "Something went wrong!" });
    }
}

const setFoodItems = items => {
    const base = addOrderForm.querySelector(".base_item select[name='items']");
    base.innerHTML = '<option value="0" selected disabled>Select a item</option>';
    foodItemsArr.forEach(item => {
        base.innerHTML += `<option value="${item?.item_id}">${item?.item_name}</option>`;
    });
}

function areArraysEqual(arr1, arr2) {
    if (arr1.length !== arr2.length) {
      return false;
    }
  
    const str1 = JSON.stringify(arr1);
    const str2 = JSON.stringify(arr2);
  
    return str1 === str2;
}

function addItem() {
    const itemsContainer = document.getElementById('itemsContainer');
    const baseItemSelect = document.getElementById("baseItemSelect");
    const prevSelects = document.querySelectorAll(".item-container select");        
    const prevSelectValues = Array.from(prevSelects).map(select => select.value);
    if (baseItemSelect.value == 0 || prevSelectValues.includes('0')) {
        showToast({ status: "warning", msg: "Please select atleast one item first!" });
        return;
    }

    const itemDiv = document.createElement('div');
    itemDiv.className = 'hstack gap-2 item-container';

    const itemSelect = document.createElement('select');
    itemSelect.name = 'items';
    itemSelect.required = true;
    itemSelect.className = 'form-control';

    const defaultOption = document.createElement('option');
    defaultOption.value = '0';
    defaultOption.textContent = 'Select an item';
    defaultOption.disabled = true;
    defaultOption.selected = true;
    itemSelect.appendChild(defaultOption);
    
    foodItemsArr.forEach(item => {        
        const option = document.createElement('option');
        option.value = item.item_id;
        option.textContent = item.item_name;
        console.log(typeof item.item_id, typeof prevSelectValues[0]);
        option.disabled = prevSelectValues.includes(item.item_id.toString());
        itemSelect.appendChild(option);
    });

    const quantityInput = document.createElement('input');
    quantityInput.name = 'quantity';
    quantityInput.placeholder = 'Quantity';
    quantityInput.min = 1;
    quantityInput.max = 10;
    quantityInput.className = 'form-control';
    quantityInput.type = 'number';
    quantityInput.required = true;

    const deleteButton = document.createElement('button');
    deleteButton.textContent = 'Delete Item';
    deleteButton.className = "btn btn-danger";
    deleteButton.onclick = function () {
        itemsContainer.removeChild(itemDiv);
    };

    itemDiv.appendChild(itemSelect);
    itemDiv.appendChild(quantityInput);
    itemDiv.appendChild(deleteButton);

    itemsContainer.appendChild(itemDiv);
}


if (addOrderForm) {
    addOrderForm.addEventListener("submit", async evt => {
        evt.preventDefault();
        const selects = evt.target.querySelectorAll("select");
        let bool = true;
        selects.forEach(select => {
            if (select.value == 0) {
                showToast({ status: "warning", msg: "Please fill out the form!" });
                bool = false;
                return;
            }
        });
        if (!bool) {
            return;
        }
        evt.target.button.disabled = true;
        const formData = {};
        formData["table_id"] = evt.target.table_id.value;
        formData["items"] = [];
        const itemsInfo = evt.target.querySelectorAll(".item-container");
        if (itemsInfo) {
            itemsInfo.forEach(item => {
                const block = {};
                block["item_id"] = item.querySelector('select').value;
                block["quantity"] = item.querySelector("input").value;   
                formData["items"].push(block)
            });
        }

        const data = JSON.parse(localStorage.getItem(localDataVar));
        const token = data?.token;

        try {
            const res = await fetch(Paths?.addOrder, {
                method: 'POST',
                body: JSON.stringify(formData),
                headers: {
                    "Content-Type": "application/json",
                    'Authorization': token
                }
            });
            const response = await res.json();
    
            if (res.ok) {                
                loader();
                document.querySelector("#addOrderModal .btn-close").click();
                showToast({ status: "success", msg: response?.msg });
                const itemsContainer = document.getElementById('itemsContainer');
                itemsContainer.innerHTML = '';
                evt.target.reset();
            } else {
                showToast({ status: "warning", msg: response?.msg });
            }
        } catch (error) {
            showToast({ status: "warning", msg: error?.message || "Something went wrong!" });
        }


        evt.target.button.disabled = false;
    });
}
