<!-- 원문: https://docs.langchain.com/langsmith/log-multimodal-traces | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 멀티모달 트레이스 기록하기

LangSmith는 트레이스의 일부로 이미지를 기록하고 렌더링하는 기능을 지원합니다. 현재 멀티모달 LLM 실행에서 지원됩니다.

이미지를 기록하려면 Python에서는 `wrap_openai`/ TypeScript에서는 `wrapOpenAI`를 사용하고, 입력의 일부로 이미지 URL이나 base64로 인코딩한 이미지를 전달하세요.

=== "Python"

    ```python
    from openai import OpenAI
    from langsmith.wrappers import wrap_openai
    client = wrap_openai(OpenAI())
    response = client.chat.completions.create(
        model="gpt-6.1-sol",
        messages=[
          {
            "role": "user",
            "content": [
              {"type": "text", "text": "What's in this image?"},
              {
                "type": "image_url",
                "image_url": {
                  "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Gfp-wisconsin-madison-the-nature-boardwalk.jpg/2560px-Gfp-wisconsin-madison-the-nature-boardwalk.jpg",
                },
              },
            ],
          }
        ],
    )
    print(response.choices[0])
    ```

이미지는 [LangSmith UI](https://smith.langchain.com)에서 트레이스의 일부로 렌더링됩니다.
