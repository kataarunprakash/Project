
let ordersArr = [];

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
                <button onclick="onOrderComplete(${item?.order_id})" class="btn btn-success text-white">Order Complete</button>
              </div>
            </div>
        </div>
    </div>`;
    });
}

const setInfoModal = id => {
    const currCard = ordersArr.find(card => parseInt(card?.order_id) === id);
    console.log(ordersArr, id);
    const modalBody = document.querySelector("#orderInfoModal .modal-body .card");
    const itemsDiv = document.querySelector("#orderInfoModal .modal-body .card .items");    
    // modalBody.querySelector("#btnWrapper").innerHTML = `<button onclick="onOrderComplete(${currCard["order_id"]})" class="btn btn-success text-white">Order Complete</button>`;
    //  btn btn-${order?.status === "Completed" ? "info" : "warning"}
    for (const key in currCard) {
        if (currCard.hasOwnProperty(key)) {
            if (key === "items" && modalBody.querySelector(`.${key}`) && currCard[key].length !== 0) {
                itemsDiv.innerHTML = '';
                currCard[key].forEach(order => {
                    itemsDiv.innerHTML += `<li>
                        <p><strong>Item Name:</strong> <span class="item_name">${order?.item_name}</span></p>
                        <p><strong>Quantity:</strong> <span class="quantity">${order?.quantity}</span></p>
                        <p><strong>Sub Total:</strong> <span class="subtotal">$ ${order?.subtotal}</span></p>                                
                        <p><strong>Status: </strong><span class="status">${order?.status}</span></p>
                        <p class="${order?.status === "Completed" ? "d-none" : ""}"><strong>Update status: </strong><a class="underline text-primary" onclick="updateItemStatus(${currCard?.order_id}, ${order?.order_item_id})" href="#">Complete</a></p>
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

const updateItemStatus = async (order_id, id) => {
    const data = JSON.parse(localStorage.getItem(localDataVar));
    const token = data?.token;
    try {
        const res = await fetch(Paths?.updateItem + id, {
            headers: {
                'Authorization': token
            },
            method: "PUT",
        });
        const response = await res.json();

        if (res.ok) {
            showToast({ status: "success", msg: response?.msg });
            await loader();
            setInfoModal(order_id);            
        } else {
            showToast({ status: "warning", msg: response?.msg });
        }
    } catch (error) {   
        showToast({ status: "warning", msg: error?.message || "Something went wrong!" });
    }    
}


const onOrderComplete = async id => {
    const data = JSON.parse(localStorage.getItem(localDataVar));
    const token = data?.token;
    try {
        const res = await fetch(Paths?.updateOrder + id, {
            headers: {
                'Authorization': token
            },
            method: "PUT",
        });
        const response = await res.json();

        if (res.ok) {
            showToast({ status: "success", msg: response?.msg });
            await loader();
            document.querySelector("#orderInfoModal .btn-close").click();
        } else {
            showToast({ status: "warning", msg: response?.msg });
        }
    } catch (error) {   
        showToast({ status: "warning", msg: error?.message || "Something went wrong!" });
    }
}

