const {loadFixture, expect, ethers} = require("./setup")

describe("GrandmaGift Contract", function () {
  let contract: any;          // variable to hold deployed contract
  let owner: any;             // owner account
  let grandchild1: any;       // first grandchild account
  let grandchild2: any;       // second grandchild account

  // Runs before each test, deploy a fresh contract
  beforeEach(async function () {
    [owner, grandchild1, grandchild2] = await ethers.getSigners();

    const GrandmaGift = await ethers.getContractFactory("GrandmaGift");

    contract = await GrandmaGift.deploy();
    await contract.waitForDeployment();  
  });

  // TEST 1: Withdraw works if birthday passed and not withdrawn yet
  it("should allow withdraw if all conditions are met", async function () {
    const pastTime = Math.floor(Date.now() / 1000) - 1000; // set birthday in the past

    await contract.addGrandchild(grandchild1.address, pastTime);

    await contract.deposit({ value: ethers.parseEther("1") });

    await contract.connect(grandchild1).withdraw();

    const g = await contract.grandchildren(grandchild1.address);
    expect(g.withdrawn).to.equal(true);
  });

  // TEST 2: Withdraw fails if grandchild not registered    
  it("should fail if not registered", async function () {
    //await contract.deposit({ value: ethers.parseEther("1") });

    await expect(
      contract.connect(grandchild1).withdraw()
    ).to.be.revertedWith("Not registered");
  });

  // TEST 3: Withdraw fails if called before birthday
  it("should fail if called before birthday", async function () {
    const futureTime = Math.floor(Date.now() / 1000) + 10000; // birthday in the future

    await contract.addGrandchild(grandchild1.address, futureTime);

    await contract.deposit({ value: ethers.parseEther("1") });

    // Attempt to withdraw should fail
    await expect(
      contract.connect(grandchild1).withdraw()
    ).to.be.revertedWith("Too early");
  });

  // TEST 4: Withdraw fails if already withdrawn
  it("should fail if already withdrawn", async function () {
    const pastTime = Math.floor(Date.now() / 1000) - 1000;

    // Add grandchild
    await contract.addGrandchild(grandchild1.address, pastTime);

    // Deposit funds
    await contract.deposit({ value: ethers.parseEther("1") });

    // First withdrawal succeeds
    await contract.connect(grandchild1).withdraw();

    // Second withdrawal should fail
    await expect(
      contract.connect(grandchild1).withdraw()
    ).to.be.revertedWith("Already withdrawn");
  });

  // TEST 5: Gift is split equally among grandchildren
  it("should split gift equally", async function () {
    const pastTime = Math.floor(Date.now() / 1000) - 1000;

    await contract.addGrandchild(grandchild1.address, pastTime);
    await contract.addGrandchild(grandchild2.address, pastTime);

    await contract.deposit({ value: ethers.parseEther("1") });

    // Check that each grandchild's share is 0.5 ETH
    const amount = await contract.giftAmount();
    expect(amount).to.equal(ethers.parseEther("0.5"));
  });
});