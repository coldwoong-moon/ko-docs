<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/datasets/permanently-delete-dataset-examples | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 데이터셋에서 예제 영구 삭제하기

`DELETE /v1/datasets/{id}/examples`

데이터셋의 모든 버전에서 예제와 그 모든 리비전을 영구 삭제합니다. 이 예제에 대한 실험 실행, 그 평가, 태스크 및 평가자 트레이스, 실험 로그도 삭제됩니다. 데이터셋과 그 버전, 실험, 다른 예제는 유지됩니다. 이 작업은 되돌릴 수 없습니다. 데이터셋에 없는 예제 ID는 건너뛰므로 반복한 요청도 성공합니다. 요청 이후에 도착한 실행과 트레이스는 유지되므로, 먼저 데이터셋의 실험이 끝날 때까지 기다리세요.

## 경로 매개변수

- **`id`** (`string`, 필수)

    데이터셋의 ID

## 쿼리 매개변수

- **`example_ids`** (`string[]`, 필수)

    삭제할 예제의 식별자로, 데이터셋 예제 ID(GlobalID) 또는 사용자가 제공한 ID입니다. 더 많은 예제를 삭제하려면 요청을 더 보내세요.

    제약: `maxItems: 100`

## 응답

### `204`

성공 응답

### `403`

접근 금지

`text/plain`: `string`

### `404`

데이터셋을 찾을 수 없음

`text/plain`: `string`

### `422`

잘못된 데이터셋 ID, 예제 ID 없음 또는 너무 많은 예제 ID

`text/plain`: `string`
