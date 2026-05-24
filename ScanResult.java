package com.phishing.phishingbackend.model;
public class ScanResult {
    private String status;  //SAFE or DANGEROUS
    private int risk;      //percentage
    private String message;  //description
    public ScanResult(){
    }
    public ScanResult(String status, int risk,String message){
        this.status=status;
        this.risk=risk;
        this.message=message;
    }
    //Getters and Setters
    public String getStatus(){
        return status;
    }
    public void setStatus(String status){
        this.status=status;
    }
    public int getRisk(){
        return risk;
    }
    public void setRisk(int risk){
        this.risk=risk;
    }
    public String getMessage(){
        return message;
    }
    public void setMessage(String message)
    {
        this.message=message;
    }}
