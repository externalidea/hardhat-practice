// SPDX-License-Identifier: MIT
pragma solidity  >=0.8.2 < 0.9.0;


contract GrandmaGift {

    address public owner;

    struct Grandchild {
        uint256 birthday;   
        bool withdrawn;     
    }

    mapping(address => Grandchild) public grandchildren;
    address[] public grandchildList;

    uint256 public giftAmount;

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    function addGrandchild(address _addr, uint256 _birthday) public onlyOwner {
        grandchildren[_addr] = Grandchild(_birthday, false);
        grandchildList.push(_addr);
    }

    function deposit() public payable onlyOwner {
        require(grandchildList.length > 0, "No grandchildren");

        giftAmount = msg.value / grandchildList.length;
    }

    function withdraw() public {
        Grandchild storage g = grandchildren[msg.sender];

        require(g.birthday != 0, "Not registered");
        require(!g.withdrawn, "Already withdrawn");
        require(block.timestamp >= g.birthday, "Too early");

        g.withdrawn = true;

        payable(msg.sender).transfer(giftAmount);
    }
}