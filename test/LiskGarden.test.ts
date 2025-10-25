import { loadFixture } from "@nomicfoundation/hardhat-toolbox/network-helpers";
import { expect } from "chai";
import { ethers } from "hardhat";

describe("LiskGarden", function () {
  // Kita pake "fixture" buat setup deploy contract sekali aja
  async function deployLiskGardenFixture() {
    const [owner, otherAccount] = await ethers.getSigners();

    const LiskGarden = await ethers.getContractFactory("LiskGarden");
    const liskGarden = await LiskGarden.deploy();

    return { liskGarden, owner, otherAccount };
  }

  // Test case 1: Ngecek harga tanaman
  it("Should have the correct PLANT_PRICE", async function () {
    const { liskGarden } = await loadFixture(deployLiskGardenFixture);

    // 0.001 ETH
    const expectedPrice = ethers.parseEther("0.001");

    // Cek apakah konstanta PLANT_PRICE di kontrak = 0.001 ETH
    expect(await liskGarden.PLANT_PRICE()).to.equal(expectedPrice);
  });

  // Test case 2: Ngecek fungsi plantSeed
  it("Should allow planting a seed and emit event", async function () {
    const { liskGarden, owner } = await loadFixture(deployLiskGardenFixture);
    const plantPrice = await liskGarden.PLANT_PRICE();

    // Jalanin fungsi plantSeed sambil kirim 0.001 ETH
    // Kita expect dia bakal emit event "PlantSeeded"
    await expect(liskGarden.plantSeed({ value: plantPrice }))
      .to.emit(liskGarden, "PlantSeeded")
      .withArgs(owner.address, 1); // Cek owner-nya bener, dan plantId-nya 1

    // Cek juga apa plantCounter-nya nambah jadi 1
    expect(await liskGarden.plantCounter()).to.equal(1);
  });

  // Test case 3: Ngetes 'require' kalo duitnya kurang
   it("Should fail if PLANT_PRICE is not met", async function () {
    const { liskGarden } = await loadFixture(deployLiskGardenFixture);

    // Coba tanam tapi gak kirim ETH
    await expect(liskGarden.plantSeed({ value: 0 }))
      .to.be.revertedWith("Need 0.001 ETH to plant"); // Cek error message-nya
  });
});