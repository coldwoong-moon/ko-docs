<!-- 원문: https://www.postgresql.org/docs/19/functions-trigger.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 9.30. 트리거 함수 {#FUNCTIONS-TRIGGER}

트리거를 사용하는 많은 경우에 사용자가 작성한 트리거 함수가 관여하지만, PostgreSQL은 사용자 정의 트리거에서 직접 사용할 수 있는 몇 가지 내장 트리거 함수를 제공합니다. 이 함수들은 [표 9.111](#BUILTIN-TRIGGERS-TABLE)에 요약되어 있습니다. (외래 키 제약 조건과 지연된 인덱스 제약 조건을 구현하는 추가 내장 트리거 함수도 있습니다. 사용자가 직접 사용할 필요가 없으므로 여기에서는 설명하지 않습니다.)

트리거를 만드는 방법에 관한 자세한 정보는 [CREATE TRIGGER](sql-createtrigger.md)를 참고하세요.

<a id="BUILTIN-TRIGGERS-TABLE"></a>**표 9.111. 내장 트리거 함수**

| 함수<br>설명<br>사용 예 |
| --- |
| `suppress_redundant_updates_trigger ( )` → `trigger`<br>아무 일도 하지 않는 갱신 작업을 억제합니다. 자세한 내용은 아래를 참고하세요.<br>`CREATE TRIGGER ... suppress_redundant_updates_trigger()` |
| `tsvector_update_trigger ( )` → `trigger`<br>연결된 일반 텍스트 문서 열에서 `tsvector` 열을 자동으로 갱신합니다. 사용할 텍스트 검색 구성은 트리거 인수로 이름을 지정합니다. 자세한 내용은 [12.4.3절](textsearch-features.md#TEXTSEARCH-UPDATE-TRIGGERS)을 참고하세요.<br>`CREATE TRIGGER ... tsvector_update_trigger(tsvcol, 'pg_catalog.swedish', title, body)` |
| `tsvector_update_trigger_column ( )` → `trigger`<br>연결된 일반 텍스트 문서 열에서 `tsvector` 열을 자동으로 갱신합니다. 사용할 텍스트 검색 구성은 테이블의 `regconfig` 열에서 가져옵니다. 자세한 내용은 [12.4.3절](textsearch-features.md#TEXTSEARCH-UPDATE-TRIGGERS)을 참고하세요.<br>`CREATE TRIGGER ... tsvector_update_trigger_column(tsvcol, tsconfigcol, title, body)` |

`suppress_redundant_updates_trigger` 함수를 행 수준 `BEFORE UPDATE` 트리거로 적용하면, 행의 데이터를 실제로 바꾸지 않는 갱신이 수행되지 않도록 막습니다. 이는 데이터가 바뀌었는지에 관계없이 항상 물리적인 행 갱신을 수행하는 일반적인 동작을 재정의합니다. (이 일반적인 동작은 검사가 필요 없으므로 갱신을 더 빠르게 실행하며, 특정한 경우에 유용하기도 합니다.)

이상적으로는 레코드의 데이터를 실제로 바꾸지 않는 갱신을 실행하지 않아야 합니다. 불필요한 갱신은 특히 변경할 인덱스가 많으면 불필요한 시간을 상당히 소비할 수 있고, 결국 vacuum해야 할 죽은 행의 공간도 소비합니다. 하지만 클라이언트 코드에서 이런 상황을 감지하는 것은 항상 쉽거나 가능한 일이 아니며, 이를 감지하는 표현식을 작성하면 오류가 생기기 쉽습니다. 대안은 데이터를 바꾸지 않는 갱신을 건너뛰는 `suppress_redundant_updates_trigger`를 사용하는 것입니다. 하지만 주의해서 사용해야 합니다. 이 트리거는 각 레코드마다 작지만 무시할 수 없는 시간을 소비하므로, 갱신의 영향을 받는 레코드 대부분이 실제로 바뀐다면 이 트리거를 사용할 때 갱신이 평균적으로 더 느려집니다.

`suppress_redundant_updates_trigger` 함수는 다음과 같이 테이블에 추가할 수 있습니다.

```sql
CREATE TRIGGER z_min_update
BEFORE UPDATE ON tablename
FOR EACH ROW EXECUTE FUNCTION suppress_redundant_updates_trigger();
```

대부분의 경우 행을 바꾸려는 다른 트리거를 재정의하지 않도록 각 행에 대해 이 트리거를 마지막에 실행해야 합니다. 트리거는 이름 순서로 실행된다는 점을 염두에 두면, 테이블에 있는 다른 모든 트리거의 이름보다 뒤에 오는 트리거 이름을 선택하게 됩니다. (그래서 예제에 "z" 접두사가 있습니다.)
