import UserForm from "./UserForm"
import UserList from "./UserList"
import {useState,useEffect} from 'react'
import {Modal} from "react-bootstrap"
import { useForm } from "react-hook-form"

function UserInfo(){
    let {register,handleSubmit,setValue}=useForm()

    //users state
    let[users,setUsers]=useState([])
    let[error,setError]=useState("")
    
    //To deal with Modal
    let [show,setShow]=useState(false)
    const handleShow=()=>{
        setShow(true)
    }
    const handleClose=()=>{
        setShow(false)
    }

    //functions to modify state
    const handleCreateUser=async(newUser)=>{
        // console.log(newUser)
    try{
        //make HTTP POST req to save this newUser in API(local API/real API)
       let res=await fetch(`http://localhost:3000/users`,{
        method:"POST",
        headers:{'Content-Type':"application/json"},
        body:JSON.stringify(newUser)
    })
     console.log("res:",res)
     if(res.status===201){
             setUsers([...users,newUser])
             setError("") //when oprtn success to clear error
             handleReadUsers() //fetch latest data from json
     }
     if(res.status===404){ //unavailable of resource
        setError(res.statusText) //sets error from response object
     }
    }catch(err){ 
        console.log(err.message)
        setError(err.message) //update error string by passing err as object.means it save errror message to state.
    }
    }
    
    // console.log("error",error) 
    const handleDeleteUser=async(id)=>{
        let res=await fetch(`http://localhost:3000/users/${id}`,{method:"DELETE"})
        console.log(res)
        let removeUser=await res.json()
        if(res.status===200){
            handleReadUsers()
        }
    }
    const handleUpdateUser=(userObjectToEdit)=>{
        // console.log(userObjectToEdit)
        //open modal
        handleShow()
        //display data of existing user in edit form
        setValue("id",userObjectToEdit.id)
        setValue("username",userObjectToEdit.username)
        setValue("dob",userObjectToEdit.dob)
        setValue("email",userObjectToEdit.email)
    }
    const handleReadUsers=async()=>{
          let res=await fetch(`http://localhost:3000/users`)
          let usersData=await res.json()
          setUsers(usersData)
    }

    const saveModifiedUser=async (modifiedUserObj)=>{
        //close modal
        handleClose()
        console.log(modifiedUserObj)
        //update existing user in json-server with modified user object(HTTP PUT)
        let res=await fetch(`http://localhost:3000/users/${modifiedUserObj.id}`,{
            method:"PUT",
            headers:{"Content-Type":"application/json"},
            body:JSON.stringify(modifiedUserObj)
    })
    console.log(res)
    if(res.status===200){
        handleReadUsers()
    }
   }
   // get existing usera data when page loaded
    useEffect(()=>{ 
        handleReadUsers()
    },[])
    return(
        <div className="row">
         <div className="col-md-6">
               {error.length !=0 && <p className="text-danger fs-2">{error}</p>}
                <UserForm handleCreateUser={handleCreateUser}/>
            </div>
         <div className="col-md-6">
             <UserList users={users} handleDeleteUser={handleDeleteUser} handleUpdateUser={handleUpdateUser} />
           </div>
           {/* modal to update user resource */}
         <Modal show={show}>
          <Modal.Dialog>
          <Modal.Header closeButton>
           <Modal.Title>Modal title</Modal.Title>
          </Modal.Header>

         <Modal.Body>
          <form onSubmit={handleSubmit(saveModifiedUser)}>
            <input disabled type="text" {...register("id")} placeholder="ID" className="text form-control mb-3" />
            <input type="text" {...register("username")} placeholder="username" className="text form-control mb-3" />
            <input type="date" {...register("dob")} className="form-control mb-3"/>
            <input type="email"{...register("email")} placeholder="email" className="form-control mb-3" />
            <button className="btn btn-success"  type="submit">Save</button>
            </form>
        </Modal.Body>
      </Modal.Dialog>
       </Modal>
        </div>
    )
}

export default UserInfo;