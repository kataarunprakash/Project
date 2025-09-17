
const loader = async () => {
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

        contentBlock.innerHTML += `<tr>
        <td>TH${item?.item_id + 1000}F</td>
        <td>${item?.item_name}</td>
        <td>${item?.description}</td>
        <td>$ ${item?.price}</td>
        <td>
            <select class="form-select" onchange="statusUpdate(event,${item?.item_id})">
                <option ${item?.is_available === 1 ? "selected disabled" : ""} value="1">Available</option>
                <option ${item?.is_available === 0 ? "selected disabled" : ""} value="0">Not Available</option>
            </select>
        </td>
        <td>
            <button class="btn btn-danger" onclick="deleteFood(event,${item?.item_id})">Delete</button>
        </td>
    </tr>`;
    });
}


const addItemForm = document.getElementById("addItemForm");
if (addItemForm) {
    addItemForm.addEventListener("submit", async evt => {
        evt.preventDefault();        
        evt.target.button.disabled = true;
        const data = JSON.parse(localStorage.getItem(localDataVar));
        const token = data?.token;

        const formData = new FormData(evt.target);
        const formDataObject = {};
    
        formData.forEach((value, key) => {
        formDataObject[key] = value;
        });

        try {
            const res = await fetch(Paths?.addFood, {
                method: 'POST',
                body: JSON.stringify(formDataObject),
                headers: {
                    "Content-Type": "application/json",
                    'Authorization': token
                }
            });
            const response = await res.json();
    
            if (res.ok) {                
                loader();
                document.querySelector("#addItemModal .btn-close").click();
                showToast({ status: "success", msg: response?.msg });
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

const statusUpdate = async (evt, id) => {
    evt.target.disabled = true;
    const data = JSON.parse(localStorage.getItem(localDataVar));
    const token = data?.token;

    try {
        const res = await fetch(Paths?.updateFood + id + "/" + evt.target.value, {
            method: 'PUT',
            headers: {
                'Authorization': token
            }
        });
        const response = await res.json();

        if (res.ok) {
            loader();
            showToast({ status: "success", msg: response?.msg });
        } else {
            showToast({ status: "warning", msg: response?.msg });
        }
    } catch (error) {   
        showToast({ status: "warning", msg: error?.message || "Something went wrong!" });
    }
    evt.target.disabled = false;
}


const deleteFood = async (evt, id) => {
    evt.target.disabled = true;
    const data = JSON.parse(localStorage.getItem(localDataVar));
    const token = data?.token;
    try {
        const res = await fetch(Paths?.deleteFood + id, {
            method: 'DELETE',
            headers: {
                'Authorization': token
            }
        });
        const response = await res.json();

        if (res.ok) {
            loader();
            showToast({ status: "success", msg: response?.msg });
        } else {
            showToast({ status: "warning", msg: response?.msg });
        }
    } catch (error) {   
        showToast({ status: "warning", msg: error?.message || "Something went wrong!" });
    }
    evt.target.disabled = false;
}