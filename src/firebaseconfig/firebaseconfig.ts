import firebase from "firebase/compat/app";
import "firebase/compat/auth";
import { firebaseConfig } from "../legacy/config";

export const app = firebase.initializeApp(firebaseConfig);
export const auth = app.auth();
