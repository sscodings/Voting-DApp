// SPDX-License-Identifier: MIT
pragma solidity ^0.8.31;

import "forge-std/Test.sol";
import "../src/Voting.sol";

contract VoteTest is Test {
    Votes public votes;

    address owner;
    address voter1 = address(2);
    address voter2 = address(3);

    function setUp() public {
        votes = new Votes();
        owner = address(this);
    }

    function testOwnerIsCorrect() public view{
        assertEq(votes.owner(), owner);
    }

    function testAddCandidate() public {
        votes.addCandidate("Modiji");
        votes.addCandidate("YogiJi");

        (string memory name1, uint votes1) = votes.candidates(0);
        (string memory name2, uint votes2) = votes.candidates(1);

        assertEq(name1, "Modiji");
        assertEq(name2, "YogiJi");
        assertEq(votes1, 0);
        assertEq(votes2, 0);
    }

    function testOnlyOwnerCanAddCandidate() public {
        vm.prank(voter1);
        vm.expectRevert("You are not the owner");

        votes.addCandidate("Modi Ji");
    }

    function testVote() public {
        votes.addCandidate("Modi Ji");

        vm.prank(voter1);
        votes.vote(0);

        (, uint vote) = votes.candidates(0);
        assertEq(vote, 1);
    }

    function testCanNotVoteTwice() public {
        votes.addCandidate("Modi Ji");

        vm.prank(voter1);
        votes.vote(0);

        vm.prank(voter1);
        vm.expectRevert("Already voted");

        votes.vote(0);
    }

    function testInvalidCandidate() public {
        vm.prank(voter1);
        vm.expectRevert("Invalid candidate");

        votes.vote(0);
    }

    function testGetWinner() public {
        votes.addCandidate("Modi Ji");
        votes.addCandidate("Yogi Ji");

        vm.prank(voter1);
        votes.vote(0);

        vm.prank(voter2);
        votes.vote(0);

        string memory winner = votes.getWinner();
        assertEq(winner, "Modi Ji");
    }
}