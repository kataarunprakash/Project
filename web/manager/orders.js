
let ordersArr = [];

const loader = async () => {
    const data = JSON.parse(localStorage.getItem(localDataVar));
    const token = data?.token;
    try {
        const res = await fetch(Paths?.getOrders + "complete", {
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



// {
//     "order_id": 4,
//     "table_id": 2,
//     "waiter_id": 3,
//     "order_time": "2023-11-26T01:55:31.000Z",
//     "status": "In Progress",
//     "total_price": 40,
//     "table_name": "Family Table 1",
//     "waiter_name": "ajaykumar1",
//     "items": [
//         {
//             "order_item_id": 4,
//             "item_name": "Chicken Dum Biryani",
//             "quantity": 1,
//             "subtotal": 20,
//             "status": "In Progress"
//         },
//         {
//             "order_item_id": 5,
//             "item_name": "Mo",
//             "quantity": 2,
//             "subtotal": 20,
//             "status": "In Progress"
//         }
//     ]
// }