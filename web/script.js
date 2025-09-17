const serverUrl = "https://9ba3-2409-40f0-24-3070-34c5-c9d-fc2a-7a07.ngrok-free.app";
const localDataVar = "tasteHubData";

const Paths = {
    login: serverUrl + "/account/login",
    getTables: serverUrl + "/table",
    addTable: serverUrl + "/table",
    deleteTable: serverUrl + "/table/",
    updateTable: serverUrl + "/table/",
    getFood: serverUrl + "/foodItem",
    addFood: serverUrl + "/foodItem",
    updateFood: serverUrl + "/foodItem/",
    deleteFood: serverUrl + "/foodItem/",
    getOrders: serverUrl + "/order/",
    addOrder: serverUrl + "/order",
    updateOrder: serverUrl + "/order/complete/",
    updateItem: serverUrl + "/order/item/complete/",
    
};

const toast = document.querySelector(".customToast");

const showToast = ({ status, msg }) => {
  toast?.classList.add(status, "active"); //status allowed values = error, success, warning.
  toast.querySelector(".content_wrapper").innerText = msg;
  setTimeout(() => {
    toast?.classList.remove("error", "success", "warning", "active");
  }, 3100);
};


const auth = () => {
    if (localStorage.getItem(localDataVar) && JSON.parse(localStorage.getItem(localDataVar))?.token) {
        loader();
        return;
    }
    window.location.href = "/";
}

const logout = () => {
    localStorage.removeItem(localDataVar);
    window.location.href = "/";
}
  
const logoutLinks = document.querySelectorAll(".logoutLink");
if (logoutLinks && logoutLinks.length) {
    logoutLinks.forEach(link => {
        link.addEventListener("click", logout);
    })
}

const loginform = document.getElementById("loginform");
if (loginform) {
    loginform.addEventListener("submit", async evt => {
        evt.preventDefault();
        const formData = new FormData(evt.target);
        const formDataObject = {};
    
        formData.forEach((value, key) => {
        formDataObject[key] = value;
        });
        evt.target.button.disabled = true;

        try {
            const res = await fetch(Paths?.login, {
                method: 'POST',
                body: JSON.stringify(formDataObject),
                headers: {
                    "Content-Type": "application/json",
                }
            });
            const response = await res.json();
    
            if (res.ok) {                
                const userType = response?.data?.user_type;                
                localStorage.setItem(localDataVar, JSON.stringify({
                    userData: response?.data,
                    token: response?.token
                }));
                window.location.href = userType === "Manager" ? "/manager/home.html" : "/waiter/home.html";
            } else {
                showToast({ status: "warning", msg: response?.msg });
            }
        } catch (error) {
            showToast({ status: "warning", msg: error?.message || "Something went wrong!" });
        }

        evt.target.button.disabled = false; 
    });
}