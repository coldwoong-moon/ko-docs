<!-- 원문: https://docs.ragas.io/en/stable/getstarted/install/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 설치

시작하려면 다음 명령으로 `pip`를 사용해 Ragas를 설치하세요.

```bash
pip install ragas
```

최신 기능을 시험해 보려면 main 브랜치에서 가장 최근 버전을 설치하세요.

```bash
pip install git+https://github.com/vibrantlabsai/ragas.git
```

코드에 기여하거나 수정할 계획이라면 저장소를 복제하고 [편집 가능한 설치](https://pip.pypa.io/en/stable/topics/local-project-installs/#editable-installs)로 설정하세요.

```bash
git clone https://github.com/vibrantlabsai/ragas.git 
pip install -e .
```

!!! note on "LangChain OpenAI 의존성 버전"
    `langchain_openai`(예: `ChatOpenAI`)를 사용한다면 버전 불일치를 피하기 위해 `langchain-core`와 `langchain-openai`를 명시적으로 설치하세요. 환경에 맞게 버전 범위를 조정할 수 있지만, 둘 다 명시적으로 설치하면 엄격한 의존성 충돌을 막는 데 도움이 됩니다.
    ```bash
    pip install -U "langchain-core>=0.2,<0.3" "langchain-openai>=0.1,<0.2" openai
    ```
