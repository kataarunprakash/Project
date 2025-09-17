
const loader = async () => {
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

const setData = (tablesArr) => {
    if (tablesArr.length === 0) {
        emptyBlock.classList.remove("d-none");
        nonEmptyBlock.classList.add("d-none");
        return;
    }
    emptyBlock.classList.add("d-none");
    nonEmptyBlock.classList.remove("d-none");
    const contentBlock = nonEmptyBlock.querySelector(".contentWrapper");
    contentBlock.innerHTML = "";
    tablesArr.forEach(table => {
        contentBlock.innerHTML += `<tr>
        <td>TH${table?.table_id + 1000}</td>
        <td>${table?.table_name}</td>
        <td>${table?.no_of_chairs}</td>
        <td>
            <select class="form-select" onchange="statusUpdate(event,${table?.table_id})">
                <option ${table?.status === "Open" ? "selected disabled" : ""} value="Open">Open</option>
                <option ${table?.status === "Reserved" ? "selected disabled" : ""} value="Reserved">Reserved</option>
                <option ${table?.status === "Closed" ? "selected disabled" : ""} value="Closed">Closed</option>
            </select>
        </td>
        <td>
            <button class="btn btn-danger" onclick="deleteTable(event,${table?.table_id})">Delete</button>
        </td>
    </tr>`;
    });
}

const statusUpdate = async (evt, id) => {
    evt.target.disabled = true;
    const data = JSON.parse(localStorage.getItem(localDataVar));
    const token = data?.token;

    try {
        const res = await fetch(Paths?.updateTable + id + "/" + evt.target.value, {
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

const deleteTable = async (evt, id) => {
    evt.target.disabled = true;
    const data = JSON.parse(localStorage.getItem(localDataVar));
    const token = data?.token;
    try {
        const res = await fetch(Paths?.deleteTable + id, {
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

const addTableForm = document.getElementById("addTableForm");
if (addTableForm) {
    addTableForm.addEventListener("submit", async evt => {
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
            const res = await fetch(Paths?.addTable, {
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
                document.querySelector("#addTableModal .btn-close").click();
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