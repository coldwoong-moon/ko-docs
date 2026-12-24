<!-- 원문: https://arize.com/docs/phoenix/tracing/how-to-tracing/importing-and-exporting-traces/importing-existing-traces | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 기존 트레이스 가져오기

Phoenix는 [OpenInference 트레이스](https://arize.com/docs/phoenix/resources/openinference)가 담긴 데이터를 불러올 수 있습니다. 따라서 기존 트레이스 데이터프레임을 Phoenix 인스턴스로 불러올 수 있습니다.

보통 이는 [모든 트레이스 저장하기](extract-data-from-spans.md)로 이전에 저장한 트레이스입니다.

### Phoenix에 연결하기

시작한 Phoenix 인스턴스를 코드에서 지정하세요. 아래 엔드포인트는 로컬 `phoenix serve`의 기본값입니다. 다른 곳에서 실행되는 배포라면 대신 그 호스트 이름을 사용하세요.

```python
import os

os.environ["PHOENIX_COLLECTOR_ENDPOINT"] = "http://localhost:6006"

# Only if the deployment has authentication enabled
# os.environ["PHOENIX_API_KEY"] = "your-api-key"
```

### 기존 Phoenix 인스턴스로 트레이스 가져오기

```python
import phoenix as px

# Re-launch the app using trace data
px.launch_app(trace=px.TraceDataset(df))

# Load traces into an existing Phoenix instance from a local file
px.launch_app(trace=px.TraceDataset.load('f7733fda-6ad6-4427-a803-55ad2182b662', directory="/my_saved_traces/"))
```

### 저장된 트레이스로 새 Phoenix 인스턴스 시작하기

로컬 노트북에서 임시 버전의 Phoenix를 시작해 트레이스를 빠르게 볼 수도 있습니다. 다만 이 Phoenix 인스턴스는 노트북 환경이 실행되는 동안에만 유지된다는 점에 유의하세요

```python
# Load traces from a dataframe
px.launch_app(trace=px.TraceDataset.load(my_traces))

# Load traces from a local file
px.launch_app(trace=px.TraceDataset.load('f7733fda-6ad6-4427-a803-55ad2182b662', directory="/my_saved_traces/"))
```

## 다음 단계

- [프로젝트](../../llm-traces/projects.md): 가져온 트레이스를 봅니다.
