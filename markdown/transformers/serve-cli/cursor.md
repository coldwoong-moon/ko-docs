<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/serve-cli/cursor | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Cursor

[Cursor](https://cursor.com)는 Sonnet, Gemini, GPT 같은 모델을 제공하는 AI 기반 코드 편집기입니다. 로컬 모델을 제공하려면 [CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS)를 활성화하세요(보안을 위해 기본적으로 비활성화되어 있음).

```bash
transformers serve --enable-cors
```

Cursor가 로컬 서버에 접근하려면 공개 주소가 필요합니다. [ngrok](https://ngrok.com/)으로 터널을 만드세요. 가입하고 인증한 다음 이 명령을 실행합니다.

```bash
ngrok http localhost:8000
```

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/transformers_serve_ngrok.png)

Cursor를 열고 **Settings > Cursor Settings > Models > API Keys**로 이동합니다.

1. 목록에서 모든 모델의 선택을 해제합니다.
2. 원하는 모델(Qwen/Qwen3-4B)을 추가합니다.
3. **OpenAI API Key** 필드에 아무 텍스트나 입력합니다(필수).
4. **Override OpenAI Base URL**에 ngrok 전달(Forwarding) 주소를 붙여 넣습니다. URL 끝에 `/v1`을 추가합니다(https://...ngrok-free.app/v1).
5. **Verify**를 클릭합니다.

이제 모델을 사용할 수 있습니다.

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/transformers_serve_cursor.png)
