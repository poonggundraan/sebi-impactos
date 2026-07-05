import numpy as np

class EmbeddingService:
    def __init__(self):
        self.index = {}  # doc_id -> vector
        # Fixed simple vocabulary for prototype
        self.vocab = ["sebi", "compliance", "penalty", "regulation", "deadline", "audit", "report", "board", "director", "shareholder", "insider", "trading"]
        
    def _text_to_vector(self, text: str) -> np.ndarray:
        text = text.lower()
        vec = np.zeros(len(self.vocab))
        for i, word in enumerate(self.vocab):
            vec[i] = text.count(word)
        # Normalize
        norm = np.linalg.norm(vec)
        if norm > 0:
            vec = vec / norm
        return vec

    def add_document(self, doc_id: str, text: str):
        self.index[doc_id] = self._text_to_vector(text)

    def search(self, query: str, top_k: int = 5) -> list:
        if not self.index:
            return []
            
        q_vec = self._text_to_vector(query)
        q_norm = np.linalg.norm(q_vec)
        if q_norm == 0:
            return []
            
        results = []
        for doc_id, vec in self.index.items():
            # Cosine similarity
            similarity = np.dot(q_vec, vec)
            results.append((doc_id, float(similarity)))
            
        results.sort(key=lambda x: x[1], reverse=True)
        return results[:top_k]

# Global singleton
embedding_service = EmbeddingService()
