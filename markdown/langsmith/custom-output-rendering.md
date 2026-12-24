<!-- 원문: https://docs.langchain.com/langsmith/custom-output-rendering | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 사용자 지정 출력 렌더링

사용자 지정 출력 렌더링을 사용하면 직접 만든 HTML 페이지로 실행 출력과 데이터셋 참조 출력을 시각화할 수 있습니다. 다음과 같은 경우에 특히 유용합니다.

- **도메인별 서식**: 의료 기록, 법률 문서 또는 기타 특수한 데이터 유형을 원래 형식으로 표시합니다.
- **사용자 지정 시각화**: 숫자 또는 구조화된 출력 데이터로 차트, 그래프, 다이어그램을 만듭니다.

이 페이지에서는 다음 내용을 배웁니다.

- LangSmith UI에서 **[사용자 지정 렌더링 구성하기](#configure-custom-output-rendering)**.
- 출력 데이터를 표시하는 **[사용자 지정 렌더러 만들기](#build-a-custom-renderer)**.
- LangSmith에서 **[사용자 지정 렌더링이 나타나는 위치 이해하기](#where-custom-rendering-appears)**.

## 사용자 지정 출력 렌더링 구성하기

사용자 지정 렌더링은 두 가지 수준에서 구성합니다.

- **데이터셋**: 실험, 실행 세부 정보 창, 주석 대기열 등 어디에 나타나든 그 데이터셋과 연관된 모든 실행에 사용자 지정 렌더링을 적용합니다.
- **주석 대기열**: 어느 데이터셋에서 왔는지와 관계없이 특정 주석 대기열 안의 모든 실행에 사용자 지정 렌더링을 적용합니다. 이 설정은 데이터셋 수준 구성보다 우선합니다.

### 에이전트 환경

[에이전트 환경](agent-environments.md)에 사용자 지정 출력 렌더링을 구성하려면 다음과 같이 합니다.

![사용자 지정 출력 렌더링 구성을 보여 주는 추적 설정](../../langsmith/img/tracing-project-custom-output-rendering-settings.png.webp)

1. 에이전트를 선택하고 **Tracing**으로 이동해 환경을 선택합니다.
2. **Edit tracing settings** 아이콘을 클릭합니다.
3. **Edit tracing settings** 창에서 **Custom Output Rendering** 섹션까지 스크롤합니다.
4. **Enable custom output rendering**을 켭니다.
5. **URL** 필드에 웹페이지 URL을 입력합니다.
6. **Save**를 클릭합니다.

### 데이터셋

데이터셋에 사용자 지정 출력 렌더링을 구성하려면 다음과 같이 합니다.

![Custom Output Rendering 옵션이 표시된 점 세 개 메뉴가 있는 데이터셋 페이지](../../langsmith/img/custom-output-rendering-menu.png.webp)

1. **Datasets & Experiments** 페이지에서 데이터셋으로 이동합니다.
2. 오른쪽 위의 **⋮**(점 세 개 메뉴)를 클릭합니다.
3. **Custom Output Rendering**을 선택합니다.
4. **Enable custom output rendering**을 켭니다.
5. **URL** 필드에 웹페이지 URL을 입력합니다.
6. **Save**를 클릭합니다.

![필드가 채워진 Custom Output Rendering 모달](../../langsmith/img/custom-output-rendering-modal.png.webp)

### 주석 대기열

!!! note

    주석 대기열의 사용자 지정 출력 렌더링은 사용 중단될 예정입니다. 대신 [사용자 지정 보기](annotation-queue-custom-views.md)를 사용하세요. 대기열은 사용자 지정 출력 렌더링과 사용자 지정 보기 중 하나만 사용할 수 있으며 둘 다 사용할 수는 없습니다.

주석 대기열에 사용자 지정 출력 렌더링을 구성하려면 다음과 같이 합니다.

![사용자 지정 출력 렌더링 구성을 보여 주는 주석 대기열 설정](../../langsmith/img/annotation-queue-custom-output-rendering-settings.png.webp)

1. **Annotation Queues** 페이지로 이동합니다.
2. 기존 주석 대기열을 클릭하거나 새로 만듭니다.
3. 주석 대기열 설정 창에서 **Custom Output Rendering** 섹션까지 스크롤합니다.
4. **Enable custom output rendering**을 켭니다.
5. **URL** 필드에 웹페이지 URL을 입력합니다.
6. **Save** 또는 **Create**를 클릭합니다.

!!! info

    사용자 지정 렌더링 설정이 여러 수준에 적용된 경우 우선순위는 주석 대기열 > 데이터셋 > 에이전트 환경입니다.

## 사용자 지정 렌더러 만들기

### 메시지 형식 이해하기

HTML 페이지는 [postMessage API](https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage)를 통해 출력 데이터를 받습니다. LangSmith는 다음 구조의 메시지를 보냅니다.

```typescript
{
  type: "output" | "reference",
  data: {
    // The outputs (actual output or reference output)
    // Structure varies based on your application
  },
  metadata: {
    inputs: {
      // The inputs that generated this output
      // Structure varies based on your application
    }
  }
}
```

- `type`: 실제 출력(`"output"`)인지 참조 출력(`"reference"`)인지 나타냅니다.
- `data`: 출력 데이터 자체입니다.
- `metadata.inputs`: 이 출력을 생성한 입력 데이터로, 맥락을 위해 제공됩니다.

!!! note

    **메시지 전달 시점**: LangSmith는 지수 백오프 재시도 메커니즘을 사용해 페이지가 느리게 로드되더라도 데이터를 받도록 합니다. 메시지는 지연 시간을 늘려 가며(100ms, 200ms, 400ms, 800ms, 1600ms, 3200ms) 최대 6번 전송됩니다.

### 구현 예제

이 예제는 들어오는 postMessage 이벤트를 수신해 페이지에 표시합니다. 각 메시지에는 번호가 매겨지고 JSON 형식으로 표시되므로, LangSmith가 렌더러에 보내는 데이터 구조를 쉽게 살펴볼 수 있습니다.

```html
<!DOCTYPE html>
<html>
    <head>
        <meta charset="UTF-8" />
        <title>PostMessage Echo</title>
        <link rel="stylesheet" href="https://unpkg.com/sakura.css/css/sakura.css" />
    </head>
    <body>
        <h1>PostMessage Messages</h1>
        <div id="messages"></div>
        <script>
            let count = 0;
            window.addEventListener("message", (event) => {
                count++;
                const header = document.createElement("h3");
                header.appendChild(document.createTextNode(`Message ${count}`));
                const code = document.createElement("code");
                code.appendChild(document.createTextNode(JSON.stringify(event.data, null, 2)));
                const pre = document.createElement("pre");
                pre.appendChild(code);
                document.getElementById("messages").appendChild(header);
                document.getElementById("messages").appendChild(pre);
            });
        </script>
    </body>
</html>
```

## 사용자 지정 렌더링이 나타나는 위치

활성화하면 사용자 지정 렌더링이 다음 위치에서 기본 출력 보기를 대체합니다.

- **실험 비교 보기**: 여러 실험의 출력을 비교할 때 나타납니다.

![사용자 지정 렌더링을 보여 주는 실험 비교 보기](../../langsmith/img/custom-output-rendering-experiment-comparison.png.webp)

- **실행 세부 정보 창**: 데이터셋과 연관된 실행을 볼 때 나타납니다.

![사용자 지정 렌더링을 보여 주는 실행 세부 정보 창](../../langsmith/img/custom-output-rendering-run-details.png.webp)

- **주석 대기열**: 주석 대기열에서 실행을 검토할 때 나타납니다.

![사용자 지정 렌더링을 보여 주는 주석 대기열](../../langsmith/img/custom-output-rendering-annotation-queue.png.webp)
