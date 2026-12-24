<!-- 원문: https://redis.io/docs/latest/develop/ai/featureform/serve-features/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 피처 제공하기

추론 시점에 Redis Feature Form 피처 뷰에서 구체화된 피처를 읽습니다.

`ff.Client.serve(...)`를 호출하여 피처 뷰에서 구체화된 피처를 읽으세요. 이 페이지는 피처 뷰가 존재하고 온라인 저장소가 준비되어 있다고 가정합니다. [빠른 시작](quickstart.md)의 `demo_customer_feature_view`가 표준 예제입니다.

예제에서는 `<workspace-id>`를 워크스페이스 UUID로 사용합니다. `ff workspace list`로 자신의 UUID를 가져오세요. 전체 워크스페이스 수명 주기는 [워크스페이스 관리하기](manage-workspace.md)를 참고하세요.

## 피처 뷰가 존재하는지 확인하기

```bash
ff graph feature-view get demo_customer_feature_view --workspace <workspace-id>
```

## 최소한의 Python 워크플로

```python
import featureform as ff

client = ff.Client(host="127.0.0.1:9090", insecure=True, workspace="<workspace-id>")
features = client.serve("demo_customer_feature_view", entity="C1001")
print(features)
```

이 예제는 TLS를 끈 상태로 로컬 서버에 연결합니다. 배포된 서버의 경우 `host`를 변경하고 `insecure=False`를 설정하세요.

## 제공이 실패하는 경우

- 피처 뷰가 준비되지 않았습니다. `ff graph feature-view get`으로 확인하고 구체화가 완료된 후 다시 확인하세요.
- 온라인 공급자를 사용할 수 없거나 등록되지 않았습니다. `ff provider list --workspace <workspace-id>`로 확인하세요.
- 호출자에게 필요한 RBAC 권한이 없습니다. 값 제공과 제공 메타데이터 읽기는 별도의 권한으로 관리됩니다. [권한 테이블](reference.md#permissions)을 참고하세요.
