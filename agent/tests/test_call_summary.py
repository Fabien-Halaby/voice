import asyncio
import unittest

from core.entities import CallSession, AgentConfig
from usecase.call_summary import CallSummarizer, fallback_summary, parse_summary


def _agent():
    return AgentConfig(
        id="a", company_id="c", name="Sara", voice_gender="female", language="fr",
        personality="friendly", greeting="", farewell="", knowledge_base="", slug="s",
    )


class ParseSummaryTest(unittest.TestCase):
    def test_full_json(self):
        s = parse_summary(
            '{"resume": "Le client veut un devis.", "sujet": "Demande de devis", '
            '"sentiment": "positive", "nom_client": "Rakoto", "telephone": "034 12 345 67", '
            '"email": "", "demande_humain": false}'
        )
        self.assertEqual(s.summary, "Le client veut un devis.")
        self.assertEqual(s.main_topic, "Demande de devis")
        self.assertEqual(s.sentiment, "positive")
        self.assertEqual(s.contact_line(), "Rakoto · 034 12 345 67")
        self.assertFalse(s.wants_human)

    def test_bad_sentiment_becomes_neutral(self):
        s = parse_summary('{"resume": "x", "sentiment": "furieux"}')
        self.assertEqual(s.sentiment, "neutral")

    def test_json_inside_text_and_string_bool(self):
        s = parse_summary('Voici : {"resume": "x", "demande_humain": "oui"} fin')
        self.assertTrue(s.wants_human)

    def test_garbage(self):
        s = parse_summary("pas de json")
        self.assertEqual(s.summary, "")


class FallbackTest(unittest.TestCase):
    def test_uses_first_customer_line(self):
        s = fallback_summary("Sara : Bonjour\nClient : Je voudrais réserver une table")
        self.assertIn("réserver une table", s.summary)

    def test_no_key_uses_fallback(self):
        summ = CallSummarizer(api_key="")
        s = asyncio.run(summ.summarize("Client : Bonjour"))
        self.assertIn("Bonjour", s.summary)


class CallSessionTest(unittest.TestCase):
    def test_transcript(self):
        c = CallSession(room_name="r", agent_config=_agent())
        c.add_transcript("Sara", "Bonjour")
        c.add_transcript("Client", "  ")
        self.assertFalse(c.has_customer_speech())
        c.add_transcript("Client", "Salut")
        self.assertTrue(c.has_customer_speech())
        self.assertEqual(c.full_transcript(), "Sara : Bonjour\nClient : Salut")


if __name__ == "__main__":
    unittest.main()
