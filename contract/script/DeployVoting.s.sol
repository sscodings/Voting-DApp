// SPDX-License-Identifier: MIT
pragma solidity ^0.8.31;

import "forge-std/Script.sol";
import "../src/Voting.sol";

contract DeployVoting is Script {
    function run() external {
        vm.startBroadcast();

        Votes votes = new Votes();

        vm.stopBroadcast();
    }
}