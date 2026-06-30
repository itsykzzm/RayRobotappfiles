const chatBox = document.getElementById("chat-box");
const input = document.getElementById("message");
const typing = document.getElementById("typing");



// تحميل المحادثة القديمة

window.onload = function(){

    let saved =
    localStorage.getItem("ray_messages");


    if(saved){

        chatBox.innerHTML = saved;

    }

};





// إضافة رسالة

function addMessage(text,type){


    let message =
    document.createElement("div");


    message.className =
    "message " + type;



    let bubble =
    document.createElement("div");


    bubble.className =
    "bubble";


    bubble.innerText = text;



    message.appendChild(bubble);


    chatBox.appendChild(message);



    saveChat();


    chatBox.scrollTop =
    chatBox.scrollHeight;


}





// حفظ

function saveChat(){

    localStorage.setItem(
        "ray_messages",
        chatBox.innerHTML
    );

}
// إرسال
async function sendMessage(){
    let text =
    input.value.trim();
    if(text === "") return;
    addMessage(text,"user");
    input.value = "";
    typing.style.display = "block";
    try{
        let response =
        await fetch(
        "http://127.0.0.1:5000/chat",
        {
            method:"POST",
            headers:{
                "Content-Type":
                "application/json"

            },
            body:JSON.stringify({
                message:text
            })
        });
        let data =
        await response.json();
        typing.style.display="none";
        addMessage(
            data.reply,
            "ray"
        );
    }
    catch(error){


        typing.style.display="none";



        addMessage(
        "⚠️ Ray server is not connected",
        "ray"
        );


        console.log(error);


    }



}








// Enter للإرسال

input.addEventListener(
"keypress",
function(e){


    if(e.key === "Enter"){

        sendMessage();

    }


});









// مسح المحادثة

function clearChat(){


    localStorage.removeItem(
    "ray_messages"
    );


    chatBox.innerHTML="";

}








// المايك

function voiceInput(){



    if(!("webkitSpeechRecognition" in window)){


        alert(
        "Your browser does not support voice"
        );


        return;

    }




    let recognition =
    new webkitSpeechRecognition();



    recognition.lang =
    "en-US";



    recognition.start();




    recognition.onresult =
    function(event){


        input.value =
        event.results[0][0].transcript;


    }


}