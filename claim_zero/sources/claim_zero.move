module claim_zero::claim_zero;

use std::string::String;

public struct Airdrop has key{
	id: UID,
	name: String,
	image_url: String,
	description: String,
}

public struct CLAIM_ZERO() has drop

fun init(){
	//create publisher and display object. Return it to sender
}

fun mint(name: String, image_url: String, description: String){
	let airdrop = Airdrop {
		object::new(ctx),
		name,
		image_url,
		description
	}
	
	airdrop 
}