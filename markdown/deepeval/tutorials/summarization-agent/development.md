<!-- 원문: https://deepeval.com/tutorials/summarization-agent/development | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 요약기 만들기

이 섹션에서는 OpenAI API를 사용해 **회의 요약 에이전트**를 만들어 보겠습니다. 요약 에이전트는 회의록 전체를 `input`으로 받아 다음을 반환할 수 있어야 합니다.

- 회의 전체의 **간결한 요약**
- 회의에서 언급된 **실행 항목 목록**

`MeetingSummarizer` 클래스에서 **모델과 요약 프롬프트**를 변수로 두고 요약기를 구현하겠습니다. 이는 이후 요약기를 평가하고 반복 개선할 때 도움이 됩니다.

!!! tip "Tip"
    평가하려는 LLM 기반 요약 에이전트가 이미 있다면 [**이 튜토리얼의 평가 섹션**](evaluation.md)으로 건너뛰어도 됩니다.

## 회의 요약기 만들기

*LLM 애플리케이션의 출력은 이를 이끄는 프롬프트만큼만 좋습니다.* 요약과 실행 항목을 생성하는 데 사용할 좋은 시스템 프롬프트를 정의하는 것이 중요합니다. 회의 요약기의 초기 단계에서는 다음 시스템 프롬프트를 사용하겠습니다.

```text
You are an AI assistant tasked with summarizing meeting transcripts clearly and accurately.
Given the following conversation, generate a concise summary that captures the key points
discussed, along with a set of action items reflecting the concrete next steps mentioned.
Keep the tone neutral and factual, avoid unnecessary detail, and do not add interpretation
beyond the content of the conversation.
```

### OpenAI API 사용하기

이제 OpenAI의 채팅 완성 API로 위의 시스템 프롬프트를 사용해 주어진 회의록의 요약과 실행 항목을 생성하는 `MeetingSummarizer` 클래스를 만들겠습니다.

```python
import os

from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()

class MeetingSummarizer:
    def __init__(
        self,
        model: str = "gpt-4",
        system_prompt: str = "",
    ):
        self.model = model
        self.client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
        self.system_prompt = system_prompt or (
            "..." # Use the above system prompt here
        )

    def summarize(self, transcript: str) -> str:

        response = self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": self.system_prompt},
                {"role": "user", "content": transcript}
            ]
        )

        content = response.choices[0].message.content.strip()
        return content
```

!!! note "Note"
    `.env` 파일에 환경 변수 `OPENAI_API_KEY`를 설정해야 합니다.

### 요약 생성하기

요약 에이전트를 정의했으니, 다음 코드를 사용해 요약을 생성할 수 있습니다

```python
with open("meeting_transcript.txt", "r") as file:
    transcript = file.read().strip()

summarizer = MeetingSummarizer()
summary = summarizer.summarize(transcript)
print(summary)
```

!!! note "Note"
    위에서 보듯 요약기에 제공하는 모의 회의록이 담긴 `meeting_transcript.txt`라는 파일을 저장해 두었습니다. 여기에 자신의 회의록을 제공하거나 제가 사용한 모의 회의록을 사용할 수 있습니다.

    ??? note "meeting_transcript.txt의 내용을 보려면 여기를 클릭하세요"

        ```text title="meeting_transcript.txt"
        [2:01:03 PM]
        Ethan:
        Hey Maya, thanks for hopping on. So, I've been looking at some of the recent
        logs from the customer support assistant. There's definitely some mixed feedback
        coming through — especially around response speed and how useful the answers
        actually are. Did you get a chance to dig into those logs in detail yet?

        [2:01:20 PM]
        Maya:
        Yeah, I took a look earlier today. Honestly, it's not completely broken or
        anything, but I get why folks are concerned. I noticed the assistant sometimes
        gives answers that are kind of vague or, worse, confidently wrong. Like, it acts
        super sure about something that's just not right, which can be really frustrating
        for users.

        [2:01:40 PM]
        Ethan:
        Exactly! I heard one of the PMs mention that the assistant suggested escalating a
        basic password reset issue to Tier 2 support. That's something that should be
        handled automatically or at least on Tier 1, right? It feels like a pretty obvious
        miss.

        [2:01:55 PM]
        Maya:
        Yeah, that kind of mistake usually happens when the assistant tries to compress
        or summarize a long conversation thread before answering. If the summary it creates
        is off — even just a little bit — everything else kind of falls apart after that.
        The answer built on a shaky summary is going to be shaky too.

        [2:02:14 PM]
        Ethan:
        Makes sense. So, when you look at it, do you think these issues are more about the
        way we're engineering the prompts or is it more a problem of the model itself? Like,
        should we be trying a different LLM, or just tweaking how we ask questions?

        [2:02:31 PM]
        Maya:
        Honestly, it's a bit of both. We've been using GPT-4o for the most part, which is
        pretty solid and fast. But last week I ran a test using Claude 3 on the exact same
        dataset, and Claude seemed more grounded in its responses, less prone to making
        stuff up. The trade-off is that Claude was noticeably slower.

        [2:02:54 PM]
        Ethan:
        How much slower are we talking?

        [2:02:56 PM]
        Maya:
        On average, about one and a half times slower. So if GPT-4o takes around 5 seconds to
        respond, Claude's coming in at about 7 to 8 seconds. That delay might not sound huge in
        isolation, but in the context of a real-time chat with customers, it's pretty noticeable.

        [2:03:14 PM]
        Ethan:
        Yeah, that latency definitely matters. From the UX perspective, once you hit that
        6-second mark, users start to lose patience. I've seen analytics where retries and
        page refreshes spike sharply after that threshold.

        [2:03:28 PM]
        Maya:
        Exactly. And those retries add load on the system, which kind of compounds the
        problem. So it's not just user frustration but also a backend scaling concern.

        [2:03:37 PM]
        Ethan:
        So, what's your gut? Do we stick with GPT-4o and accept some of these errors because
        it's faster? Or do we switch to Claude to get better quality at the expense of speed?

        [2:03:49 PM]
        Maya:
        I'm leaning towards keeping GPT-4o as the main model for now, mainly because speed is
        critical. But we can implement Claude as a fallback option — like a second pass when
        the assistant's confidence is low or if it detects uncertainty.

        [2:04:06 PM]
        Ethan:
        Kind of like a two-step verification for answers?

        [2:04:09 PM]
        Maya:
        Yeah, exactly. The idea is that the first pass gives you a quick answer, and only when
        something smells off do you invoke the slower but more reliable model. Of course, we'll
        need a solid way to detect when the assistant isn't confident.

        [2:04:24 PM]
        Ethan:
        Right now, what kind of signals do we have to measure confidence?

        [2:04:28 PM]
        Maya:
        Not much, unfortunately. We mostly log latency and token usage for cost monitoring, but
        we don't have anything baked in that measures the quality or confidence of responses.

        [2:04:40 PM]
        Ethan:
        Could we use something like embedding similarity? Like, compare the semantic similarity
        between the original support ticket and the assistant's summary or answer to see if they align?

        [2:04:51 PM]
        Maya:
        That's a great idea. If the embeddings show a big drift between the question and the
        summary, that could definitely flag a problematic response. The trick is embeddings
        themselves aren't free, cost-wise.

        [2:05:05 PM]
        Ethan:
        Finance is already watching our token and API spend like hawks, so we need to be careful.

        [2:05:11 PM]
        Maya:
        Yeah, but there are tricks like quantizing embeddings down to 8-bit precision, which can
        reduce storage and compute cost by a lot. It's not perfect, but it might be enough to keep
        costs manageable while adding that confidence signal.

        [2:05:27 PM]
        Ethan:
        Okay, that sounds promising. Let's explore that.

        [2:05:30 PM]
        Ethan:
        Another thing from UX feedback — some users say the assistant sounds really robotic, even
        when it gives a correct answer. It lacks that human touch or empathy you'd expect from a
        real support agent.

        [2:05:44 PM]
        Maya:
        Yeah, that doesn't surprise me. Our system prompt is pretty barebones — polite but definitely
        generic. No personality, no empathy cues, nothing to make it sound warm or relatable.

        [2:05:57 PM]
        Ethan:
        What about fine-tuning the model on actual support transcripts? Would that help?

        [2:06:02 PM]
        Maya:
        I'm cautious about full fine-tuning right now. It's costly, time-consuming, and the results
        can be unpredictable. Instead, I'd recommend focusing on prompt tuning — like few-shot learning
        where we include a few anonymized example replies in the prompt. That can help steer tone
        without the overhead of full model retraining.

        [2:06:22 PM]
        Ethan:
        So basically, you put a couple of well-written, human-sounding responses in the prompt to
        guide the model's style?

        [2:06:26 PM]
        Maya:
        Exactly. It's a lot lighter weight and faster to iterate on. And if it works, we could
        eventually create domain-specific prompts too — like one set for billing questions,
        another for technical support — but start simple.

        [2:06:41 PM]
        Ethan:
        Makes sense. One last thing I was thinking about — how should the UI handle cases when
        the assistant's confidence is low? Like, do we just let it answer anyway or should we add
        some fallback messaging?

        [2:06:54 PM]
        Maya:
        I'd strongly advocate for a fallback banner or prompt, something like “Not sure about
        this? Contact a human agent.” Better to admit uncertainty than provide bad info that
        could confuse or frustrate customers.

        [2:07:06 PM]
        Ethan:
        Yeah, I totally agree. But I guess the challenge will be tuning how often that shows
        up so it's helpful but not annoying.

        [2:07:11 PM]
        Maya:
        Definitely. We want it to trigger only on real low-confidence cases, not on every
        little uncertainty.

        [2:07:16 PM]
        Ethan:
        Alright, sounds like we have a good plan. I'll sync with design on the fallback UX messaging,
        and you can start working on the similarity scoring and the two-pass system with GPT-4o and
        Claude?

        [2:07:28 PM]
        Maya:
        Yeah, I'll prioritize building that similarity metric and set up a test run for the hybrid
        model approach over the next few days.

        [2:07:34 PM]
        Ethan:
        Perfect. Let's regroup next week and see how things look.

        [2:07:37 PM]
        Maya:
        Sounds good. One step at a time, right?
        ```

요약기를 실행한 결과 생성된 요약은 *마크다운 문자열*이었습니다(대부분의 LLM이 기본적으로 이렇게 응답합니다). LLM의 응답을 파싱해 사용자에게 매력적인 UI/UX 인터페이스를 만들어야 하므로 이는 바람직하지 않습니다.
현재 LLM이 준 출력으로 할 수 있는 최선을 생성된 원시 출력과 함께 아래에 보여 드리겠습니다.

<!-- -->

=== "UI"

    ![요약과 번호가 매겨진 실행 항목 목록이 있는 LLM의 마크다운 출력을 상자 하나에 그대로 표시하는 회의 요약기 웹 앱](../../../../deepeval/media/screenshots/example-apps/meeting-summarizer-markdown-output.webp)

=== "Raw"

    ```md
    **Meeting Summary:**

    Ethan and Maya discussed performance concerns with the current customer support assistant, particularly issues with inaccurate or vague responses and slow performance trade-offs when using different language models. Maya noted that while GPT-4o offers faster responses, Claude 3 provides more grounded and reliable answers but with higher latency. They agreed to continue using GPT-4o as the primary model and implement Claude as a fallback for low-confidence cases.

    To address quality issues, they explored confidence detection via embedding similarity between the input and the assistant's summary. Maya suggested using 8-bit quantized embeddings to manage cost. They also discussed improving the assistant's tone and empathy using prompt tuning instead of full model fine-tuning.

    On the UX side, they agreed to implement fallback messaging for low-confidence responses, ensuring it's helpful without being intrusive.

    ---

    **Action Items:**

    1. **Maya** to develop a similarity scoring method using embeddings to detect low-confidence responses.
    2. **Maya** to test and prototype a hybrid response system using GPT-4o as the default and Claude 3 as a fallback.
    3. **Maya** to explore prompt tuning with few-shot examples to improve the assistant's tone and empathy.
    4. **Ethan** to coordinate with the design team on fallback UI messaging for low-confidence responses.
    5. **Team** to regroup next week to review progress on the hybrid model and confidence detection efforts.
    ```

<!-- -->

## 회의 요약기 업데이트하기

응답의 파싱과 구조를 개선하기 위해 `MeetingSummarizer`를 두 개의 헬퍼 함수로 나누겠습니다.

* `get_summary()`: 회의 요약을 생성합니다
* `get_action_items()`: 실행 항목을 추출합니다

이 방식을 사용하면 작업마다 맞춤 시스템 프롬프트를 사용할 수 있어 예측 가능한 출력(예: JSON 또는 일반 텍스트)이 보장됩니다. 또한 각 함수를 독립적으로 테스트할 수 있어 평가의 유연성도 높아집니다.

### 요약 생성하기

이제 회의록에서 **요약만** 생성하는 헬퍼 함수를 만들겠습니다. 이렇게 하면 요약이 만들어지는 방식을 더 세밀하게 제어할 수 있고 이후 단계에서 **구성 요소 수준 평가**를 할 수 있습니다. 요약을 생성하는 데 사용할 시스템 프롬프트는 다음과 같습니다.

#### 요약 생성을 위한 시스템 프롬프트:

```text
You are an AI assistant summarizing meeting transcripts. Provide a clear and
concise summary of the following conversation, avoiding interpretation and
unnecessary details. Focus on the main discussion points only. Do not include
any action items. Respond with only the summary as plain text — no headings,
formatting, or explanations.
```

요약을 생성하는 헬퍼 함수를 정의하는 방법은 다음과 같습니다.

```python
...
class MeetingSummarizer:
    ...
    def get_summary(self, transcript: str) -> str:
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": self.summary_system_prompt},
                    {"role": "user", "content": transcript}
                ]
            )

            summary = response.choices[0].message.content.strip()
            return summary
        except Exception as e:
            print(f"Error generating summary: {e}")
            return f"Error: Could not generate summary due to API issue: {e}"
```

### 실행 항목 생성하기

이제 제공된 회의록의 **실행 항목만** 생성하는 헬퍼 함수를 만들겠습니다. 실행 항목은 `json` 형식으로 생성해야 하며, 이렇게 하면 쉽게 파싱해 다양한 형태로 렌더링할 수 있습니다.

#### 실행 항목 생성을 위한 시스템 프롬프트:

```text
Extract all action items from the following meeting transcript. Identify individual
and team-wide action items in the following format:

{
  "individual_actions": {
    "Alice": ["Task 1", "Task 2"],
    "Bob": ["Task 1"]
  },
  "team_actions": ["Task 1", "Task 2"],
  "entities": ["Alice", "Bob"]
}

Only include what is explicitly mentioned. Do not infer. You must respond strictly in
valid JSON format — no extra text or commentary.
```

실행 항목을 생성하는 헬퍼 함수를 정의하는 방법은 다음과 같습니다.

```python
class MeetingSummarizer:
    ...
    def get_action_items(self, transcript: str) -> dict:
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": self.action_item_system_prompt},
                    {"role": "user", "content": transcript}
                ]
            )

            action_items = response.choices[0].message.content.strip()
            try:
                return json.loads(action_items)
            except json.JSONDecodeError:
                return {"error": "Invalid JSON returned from model", "raw_output": action_items}
        except Exception as e:
            print(f"Error generating action items: {e}")
            return {"error": f"API call failed: {e}", "raw_output": ""}
```

이제 `summarize()` 함수에서 이 헬퍼 함수들을 호출하고 각각의 응답을 반환할 수 있습니다. 방법은 다음과 같습니다.

```python
class MeetingSummarizer:
    ...
    def summarize(self, transcript: str) -> tuple[str, dict]:
        summary = self.get_summary(transcript)
        action_items = self.get_action_items(transcript)

        return summary, action_items
```

새 `MeetingSummarizer`는 다음과 같이 실행할 수 있습니다.

```python
summarizer = MeetingSummarizer()

with open("meeting_transcript.txt", "r") as file:
    transcript = file.read().strip()

summary, action_items = summarizer.summarize(transcript)
print(summary)
print("JSON:")
print(json.dumps(action_items, indent=2))
```

✅ 축하합니다! 🎉 텍스트 문자열로 요약을 생성하고, 원하는 방식으로 파싱하고 조작할 수 있는 `JSON` 객체로 실행 항목을 출력하는 매우 견고한 요약 에이전트를 만들었습니다.

다음은 새 응답을 어떻게 조작할 수 있는지 보여 주는 보기 좋은 UI의 예시입니다.

<!-- -->

=== "UI"

    ![구조화된 출력을 요약 단락과 Maya와 Ethan의 개별 체크박스 실행 항목으로 렌더링한 회의 요약기 웹 앱](../../../../deepeval/media/screenshots/example-apps/meeting-summarizer-structured-output.webp)

=== "Raw Summary"

    ```text
    Ethan and Maya discussed recent feedback on the customer support assistant, focusing on concerns around response speed and answer quality. Key issues included vague or incorrect answers and misclassification of simple issues, which may stem from inaccurate internal summarization.

    They debated whether the problems are due to prompt engineering or the model itself. Maya shared results comparing GPT-4o and Claude 3, noting that Claude gave more reliable responses but was slower. Ethan emphasized the importance of latency for user experience.

    They considered a hybrid approach using GPT-4o for speed and Claude as a fallback when confidence is low. However, current systems lack effective confidence metrics. They explored using embedding similarity as a potential signal, while being mindful of associated costs.

    The conversation also touched on user feedback about the assistant's robotic tone. Maya recommended prompt tuning with example replies instead of full model fine-tuning to improve tone and empathy.

    Finally, they discussed UI strategies for low-confidence responses, agreeing that a fallback prompt suggesting human assistance would improve user trust, provided it's used judiciously.
    ```

=== "Raw Actions items"

    ```json
    {
      "individual_actions": {
        "Ethan": ["Sync with design on the fallback UX messaging"],
        "Maya": [
          "Build the similarity metric",
          "Set up a test run for the hybrid model approach using GPT-4o and Claude"
        ]
      },
      "team_actions": [],
      "entities": ["Ethan", "Maya"]
    }
    ```

<!-- -->

이제 원하는 형식으로 응답을 생성하는 요약 에이전트가 생겼습니다. 다음은 이 에이전트가 얼마나 잘 작동하는지 평가할 차례입니다. 많은 개발자가 출력을 한번 훑어보고 충분히 좋다고 가정하는 데 그칩니다. 하지만 **LLM은 확률적이며 일관성이 없기 쉽습니다**. 결과를 눈으로 확인하는 것으로는 미묘한 회귀, 논리 오류, 환각된 실행 항목을 잡아낼 수 없습니다. 그래서 엄격한 평가가 필수적입니다.

다음 섹션에서는 `deepeval`을 사용해 [요약 에이전트를 평가하는 방법](evaluation.md)을 살펴보겠습니다.
