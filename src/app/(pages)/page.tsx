"use client";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";


export default function LinkedInPostPage() {
    const navigate = useRouter()
  return (
    <div className="max-w-xl mx-auto mt-20 p-8 bg-white rounded shadow flex gap-4 items-center">
      <Button
        onClick={() => {
            signOut()
           
        }} 
        className="text-lg font-medium"
      >
    لاگ اوت کن
      </Button>
      <Button
        onClick={() => {
        
            navigate.push("/twitter-post")
        }} 
        className="text-lg font-medium"
      >
        تویت کن{" "}
      </Button>
      <Button
        onClick={() => {
          
            navigate.push("/linkedin-post")
        }} 
        className="text-lg font-medium"
      >
        لینکدین پست کن{" "}
      </Button>
    </div>
  );
}
