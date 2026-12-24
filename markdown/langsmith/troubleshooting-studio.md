<!-- 원문: https://docs.langchain.com/langsmith/troubleshooting-studio | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Studio 문제 해결

## Safari 연결 문제

Safari는 localhost의 일반 HTTP 트래픽을 차단합니다. `langgraph dev`로 Studio를 실행하면 "Failed to load assistants" 오류가 표시될 수 있습니다.

### 해결 방법 1: Cloudflare Tunnel 사용하기

=== "Python"

    ```shell
    pip install -U langgraph-cli>=0.2.6
    langgraph dev --tunnel
    ```

명령이 터널 URL을 출력합니다. Studio를 연결하려면 다음과 같이 합니다.

1. 터널 URL을 복사합니다(예: `https://hamilton-praise-heart-costumes.trycloudflare.com`).
2. `https://smith.langchain.com/studio/`에서 Studio를 엽니다.
3. **Connect to a local server**를 클릭합니다.
4. 터널 URL을 붙여 넣고 **Allowed Origins**에 추가합니다.
5. **Connect**를 클릭합니다.

이 수동 단계는 보안을 위해 필요합니다. Studio는 외부 URL에 연결하기 전에 사용자의 명시적인 확인을 요구합니다.

!!! note

    Cloudflare 터널은 불안정할 수 있으며 간헐적으로 연결이 끊어질 수 있습니다.

### 해결 방법 2: Chromium 브라우저 사용하기

Chrome과 기타 Chromium 브라우저는 localhost에서 HTTP를 허용합니다. 추가 구성 없이 `langgraph dev`를 사용하세요.

## Chrome 연결 문제

Chrome 버전 142부터 [`langgraph dev`](cli.md)로 [LangSmith Studio](studio.md)를 로컬 개발 서버에 연결하려고 하면 "TypeError: Failed to fetch"와 함께 "Failed to initialize Studio" 오류가 발생할 수 있습니다. `http://127.0.0.1:2024/docs`의 API 서버가 정상적으로 로드되는 경우에도 발생합니다.

**근본 원인:** Chrome 142는 대체 동작 없이 Private Network Access(PNA) 사양을 완전히 적용하며, 이에 따라 HTTPS 사이트(예: `https://smith.langchain.com`)가 HTTP localhost 서버에 접근하는 것을 기본적으로 차단합니다.

### 증상

- `langgraph dev`를 실행하면 서버가 정상적으로 시작됩니다.
- `http://127.0.0.1:2024/docs`로 이동하면 API 문서가 올바르게 표시됩니다.
- `https://smith.langchain.com`의 LangSmith Studio에 "Failed to initialize Studio - Please verify if the API server is running or accessible from the browser. TypeError: Failed to fetch"가 표시됩니다.
- 브라우저 콘솔에 `Permission was denied for this request to access the 'unknown' address space`와 같은 오류가 표시됩니다.

### 해결 방법: Chrome에서 로컬 네트워크 접근 허용하기

1. Chrome에서 `https://smith.langchain.com`의 LangSmith Studio를 엽니다.
2. 주소 표시줄 왼쪽의 **자물쇠 아이콘**(또는 사이트 정보 아이콘)을 클릭합니다.
3. 드롭다운에서 **"Local network access"** 옵션을 찾습니다.
4. 설정을 **"Ask (default)"** 또는 **"Block"**에서 **"Allow"**로 변경합니다.
5. 페이지를 새로고침합니다.

이제 Studio가 로컬 개발 서버에 정상적으로 연결됩니다.

### 추가 문제 해결

**브라우저 확장 프로그램 충돌 확인하기**

브라우저 확장 프로그램(특히 Ollama Chrome 확장 프로그램이나 AI 모델 확장 프로그램)이 localhost 연결을 방해할 수 있습니다.

1. 모든 브라우저 확장 프로그램을 일시적으로 비활성화합니다.
2. Chrome을 다시 시작합니다.
3. Studio에 다시 연결해 봅니다.
4. 동작하면 확장 프로그램을 하나씩 다시 활성화해 원인을 찾습니다.

**의존성이 최신인지 확인하기**

```shell
pip install -U "langgraph-cli[inmem]"
```

**브라우저 캐시와 사이트 데이터 지우기**

1. Chrome에서 **Settings** > **Privacy and Security** > **Site Settings**로 이동합니다.
2. 목록에서 `https://smith.langchain.com`을 찾습니다.
3. **Clear data**를 클릭합니다.
4. Chrome을 다시 시작하고 다시 시도합니다.

## Brave 연결 문제

Brave는 Brave Shields가 활성화되어 있으면 localhost의 일반 HTTP 트래픽을 차단합니다. `langgraph dev`로 Studio를 실행하면 "Failed to load assistants" 오류가 표시될 수 있습니다.

### 해결 방법 1: Brave Shields 비활성화하기

URL 표시줄의 Brave 아이콘을 사용해 LangSmith에 대해 Brave Shields를 비활성화합니다.

### 해결 방법 2: Cloudflare Tunnel 사용하기

=== "Python"

    ```shell
    pip install -U langgraph-cli>=0.2.6
    langgraph dev --tunnel
    ```

명령이 터널 URL을 출력합니다. Studio를 연결하려면 다음과 같이 합니다.

1. 터널 URL을 복사합니다(예: `https://hamilton-praise-heart-costumes.trycloudflare.com`).
2. `https://smith.langchain.com/studio/`에서 Studio를 엽니다.
3. **Connect to a local server**를 클릭합니다.
4. 터널 URL을 붙여 넣고 **Allowed Origins**에 추가합니다.
5. **Connect**를 클릭합니다.

이 수동 단계는 보안을 위해 필요합니다. Studio는 외부 URL에 연결하기 전에 사용자의 명시적인 확인을 요구합니다.

## 그래프 엣지 문제

정의되지 않은 조건부 엣지는 그래프에 예상하지 못한 연결로 표시될 수 있습니다. 제대로 정의되어 있지 않으면 Studio가 조건부 엣지에서 다른 모든 노드로 갈 수 있다고 가정하기 때문입니다. 이를 해결하려면 다음 방법 중 하나로 라우팅 경로를 명시적으로 정의하세요.

### 해결 방법 1: 경로 맵

라우터 출력과 대상 노드 사이의 매핑을 정의합니다.

=== "Python"

    ```python
    graph.add_conditional_edges("node_a", routing_function, {True: "node_b", False: "node_c"})
    ```

<a id="python"></a>

### 해결 방법 2: 라우터 타입 정의

Python의 `Literal` 타입을 사용해 가능한 라우팅 목적지를 지정합니다.

```python
def routing_function(state: GraphState) -> Literal["node_b","node_c"]:
    if state['some_condition'] == True:
        return "node_b"
    else:
        return "node_c"
```

## Studio 실험 문제 해결

### **Run experiment** 버튼이 비활성화됨

다음을 확인하세요.

- **배포된 애플리케이션**: 애플리케이션이 LangSmith에 배포되어 있다면 이 기능을 활성화하기 위해 새 리비전을 만들어야 할 수 있습니다.
- **로컬 개발 서버**: 애플리케이션을 로컬에서 실행한다면 최신 버전의 `langgraph-cli`로 업그레이드했는지 확인하세요(`pip install -U langgraph-cli`). 또한 프로젝트의 `.env` 파일에 `LANGSMITH_API_KEY`를 설정해 추적이 활성화되어 있는지 확인하세요.

### 평가자 결과가 없음

실험을 실행하면 연결된 평가자는 대기열에서 실행되도록 예약됩니다. 결과가 바로 보이지 않는다면 아직 대기 중일 가능성이 큽니다.
