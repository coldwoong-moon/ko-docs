<!-- 원문: https://redis.io/docs/latest/develop/ai/featureform/query-data/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 데이터 쿼리하기

ff CLI로 Redis Feature Form 카탈로그를 검사하고 데이터셋, 학습 세트, 피처 뷰를 쿼리합니다.

리소스를 적용한 후에는 두 가지 명령이 결과를 검사하는 데 도움이 됩니다. `ff catalog`는 각 리소스가 구체화된 위치를 보고하고, `ff dataframe query`는 데이터셋, 학습 세트, 피처 뷰에서 샘플링된 행을 읽습니다.

## 구체화된 위치 검사하기

Feature Form 카탈로그는 각 리소스가 물리적으로 구체화된 위치를 기록합니다. 이는 Unity Catalog, Glue, Iceberg 카탈로그와 같은 시스템과는 별개입니다. 각 카탈로그 항목은 논리적 리소스 이름, 소유 공급자, 상태, 물리적 테이블/경로/네임스페이스, 업데이트 타임스탬프를 보여 줍니다.

### 카탈로그 항목 나열하기

```bash
ff catalog list --workspace <workspace-id>
```

### 하나의 리소스 검사하기

```bash
ff catalog get demo_transactions --workspace <workspace-id>
```

카탈로그를 그래프 보기와 함께 사용하세요. 그래프는 리소스가 존재하는 이유를 설명하고, 카탈로그는 리소스가 구체화된 위치를 보여 줍니다.

## 데이터셋, 학습 세트, 피처 뷰 쿼리하기

적용된 후의 데이터셋, 학습 세트 또는 피처 뷰의 행을 검사하려면 `ff dataframe query`를 사용하세요.

### 데이터셋 쿼리하기

```bash
ff dataframe query demo_transactions \
  --workspace <workspace-id> \
  --server localhost:9090 \
  --kind dataset \
  --limit 10 \
  --insecure
```

### 지원되는 종류

- `dataset`
- `training_set`
- `feature_view`

### 유용한 플래그

- `--columns`
- `--filter`
- `--limit`
- `--output table|json|csv`

데이터프레임 명령은 gRPC Flight 엔드포인트를 사용합니다. 연결 실패는 보통 Feature Form 서버와의 전송 방식 또는 엔드포인트 불일치를 나타냅니다.
