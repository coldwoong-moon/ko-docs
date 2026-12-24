<!-- 원문: https://docs.langchain.com/langsmith/custom-docker | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Dockerfile을 사용자 지정하는 방법

사용자는 상위 LangGraph 이미지를 가져오는 부분 다음에 Dockerfile에 추가할 줄의 배열을 넣을 수 있습니다. 그러려면 `langgraph.json` 파일을 수정해 실행할 명령을 `dockerfile_lines` 키에 전달하기만 하면 됩니다. 예를 들어 그래프에서 `Pillow`를 사용하려면 다음 의존성을 추가해야 합니다.

```
{
    "dependencies": ["."],
    "graphs": {
        "openai_agent": "./openai_agent.py:agent",
    },
    "env": "./.env",
    "dockerfile_lines": [
        "RUN apt-get update && apt-get install -y libjpeg-dev zlib1g-dev libpng-dev",
        "RUN pip install Pillow"
    ]
}
```

이렇게 하면 `jpeg`나 `png` 이미지 형식을 다룰 때 Pillow를 사용하는 데 필요한 시스템 패키지가 설치됩니다.
