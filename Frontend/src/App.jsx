import React, { useEffect, useState } from "react";
import { ethers } from "ethers";
import { contractAddress, abi } from "./contract";

function App() {
  const [account, setAccount] = useState("");
  const [contract, setContract] = useState(null);
  const [newCandidate,setNewCandidate]=useState("");
  const [candidates, setCandidates] = useState([]);
  const [winner, setWinner] = useState("");
  const [loading, setLoading] = useState(false);

  const connectWallet = async () => {
    if (!window.ethereum) {
      return alert("Install Metamask");
    }

    const accounts = await window.ethereum.request({
      method: "eth_requestAccounts",
    });

    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();

    const contractInstance = new ethers.Contract(
      contractAddress,
      abi,
      signer
    );

    setAccount(accounts[0]);
    setContract(contractInstance);
  };

  const addCandidate = async () => {
    if (!contract) return;

    if (!newCandidate.trim()) {
      alert("Enter candidate name");
      return;
    }

    try {
      setLoading(true);

      const tx = await contract.addCandidate(newCandidate);
      await tx.wait();

      setNewCandidate(""); // clear input
      await loadCandidates(); // refresh list

    } catch (err) {
      alert(err.reason || "Failed to add candidate");
    }

    setLoading(false);
  };

  const loadCandidates = async () => {
    if (!contract) return;

    let temp = [];

    for (let i = 0; i < 20; i++) {
      try {
        const c = await contract.candidates(i);

        temp.push({
          name: c.name,
          votes: Number(c.votes),
        });
      } catch {
        break;
      }
    }

    setCandidates(temp);
  };

  const vote = async (index) => {
    if (!contract) return;

    try {
      setLoading(true);
      const tx = await contract.vote(index);
      await tx.wait();

      await loadCandidates();
    } catch (err) {
      alert(err.reason || "Transaction failed");
    }

    setLoading(false);
  };

  const getWinner = async () => {
    if (!contract) return;

    const w = await contract.getWinner();
    setWinner(w);
  };

  useEffect(() => {
    if (contract) {
      loadCandidates();
    }
  }, [contract]);

  return (
    <div style={styles.app}>
      <div style={styles.container}>
        <h1 style={styles.title}>🗳️ Voting DApp</h1>

        {!account ? (
          <button style={styles.primaryBtn} onClick={connectWallet}>
            Connect Wallet
          </button>
        ) : (
          <p style={styles.account}>Connected: {account}</p>
        )}

        {/* ADD CANDIDATE */}
        {account && (
          <div style={styles.card}>
            <h2>Add Candidate</h2>
            <div style={styles.row}>
              <input
                style={styles.input}
                placeholder="Enter candidate name"
                value={newCandidate}
                onChange={(e) => setNewCandidate(e.target.value)}
              />
              <button
                style={styles.primaryBtn}
                onClick={addCandidate}
                disabled={loading}
              >
                Add
              </button>
            </div>
          </div>
        )}

        {/* CANDIDATES */}
        <div style={styles.card}>
          <h2>Candidates</h2>

          {candidates.length === 0 ? (
            <p>No candidates found</p>
          ) : (
            <div style={styles.grid}>
              {candidates.map((c, i) => (
                <div key={i} style={styles.candidateCard}>
                  <h3>{c.name}</h3>
                  <p>{c.votes} votes</p>

                  <button
                    style={styles.voteBtn}
                    onClick={() => vote(i)}
                    disabled={loading}
                  >
                    Vote
                  </button>
                </div>
              ))}
            </div>
          )}

          <button style={styles.secondaryBtn} onClick={loadCandidates}>
            🔄 Refresh
          </button>
        </div>

        {/* WINNER */}
        <div style={styles.card}>
          <h2>Winner</h2>
          <button style={styles.primaryBtn} onClick={getWinner}>
            Get Winner
          </button>
          <h3 style={{ marginTop: "10px" }}>{winner}</h3>
        </div>
      </div>
    </div>
  );
}

const styles = {
  app: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #0f2027, #203a43, #2c5364)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontFamily: "Arial",
    color: "#fff",
  },

  container: {
    width: "90%",
    maxWidth: "900px",
  },

  title: {
    textAlign: "center",
    marginBottom: "20px",
    fontSize: "2.5rem",
  },

  account: {
    textAlign: "center",
    marginBottom: "20px",
    color: "#00ffcc",
  },

  card: {
    background: "rgba(255, 255, 255, 0.1)",
    backdropFilter: "blur(10px)",
    padding: "20px",
    borderRadius: "15px",
    marginBottom: "20px",
    boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
  },

  row: {
    display: "flex",
    gap: "10px",
  },

  input: {
    flex: 1,
    padding: "10px",
    borderRadius: "8px",
    border: "none",
    outline: "none",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "15px",
    marginTop: "15px",
  },

  candidateCard: {
    background: "rgba(255,255,255,0.15)",
    padding: "15px",
    borderRadius: "12px",
    textAlign: "center",
    transition: "0.3s",
  },

  primaryBtn: {
    padding: "10px 15px",
    borderRadius: "8px",
    border: "none",
    background: "#00c6ff",
    backgroundImage: "linear-gradient(45deg, #00c6ff, #0072ff)",
    color: "#fff",
    cursor: "pointer",
    fontWeight: "bold",
  },

  secondaryBtn: {
    marginTop: "15px",
    padding: "8px 12px",
    borderRadius: "8px",
    border: "none",
    background: "#555",
    color: "#fff",
    cursor: "pointer",
  },

  voteBtn: {
    marginTop: "10px",
    padding: "8px 12px",
    borderRadius: "8px",
    border: "none",
    background: "linear-gradient(45deg, #ff512f, #dd2476)",
    color: "#fff",
    cursor: "pointer",
  },
};

export default App;