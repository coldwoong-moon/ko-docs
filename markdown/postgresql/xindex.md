<!-- 원문: https://www.postgresql.org/docs/19/xindex.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 36.16. 확장과 인덱스의 연결 {#XINDEX}

지금까지 설명한 절차로 새 타입, 새 함수, 새 연산자를 정의할 수 있습니다. 하지만 새 데이터 타입의 열에 대한 인덱스는 아직 정의할 수 없습니다. 그렇게 하려면 새 데이터 타입에 대한 *연산자 클래스*를 정의해야 합니다. 이 절의 뒷부분에서는 이 개념을 예로 설명합니다. 복소수를 절댓값의 오름차순으로 저장하고 정렬하는, B-tree 인덱스 메서드용 새 연산자 클래스입니다.

연산자 클래스는 의미상 호환되는 클래스 사이의 관계를 보여 주기 위해 *연산자 패밀리*로 묶을 수 있습니다. 단일 데이터 타입만 관련된 경우에는 연산자 클래스로 충분하므로, 먼저 그 경우에 초점을 맞춘 다음 연산자 패밀리로 돌아오겠습니다.

## 36.16.1. 인덱스 메서드와 연산자 클래스 {#XINDEX-OPCLASS}

연산자 클래스는 [B-Tree](https://www.postgresql.org/docs/19/btree.html)나 [GIN](https://www.postgresql.org/docs/19/gin.html)과 같은 인덱스 접근 메서드와 연관됩니다. 사용자 정의 인덱스 접근 메서드는 [CREATE ACCESS METHOD](sql-create-access-method.md)로 정의할 수 있습니다. 자세한 내용은 [63장](https://www.postgresql.org/docs/19/indexam.html)을 참고하세요.

인덱스 메서드의 루틴은 인덱스 메서드가 다룰 데이터 타입에 관해 직접 알지 못합니다. 대신 *연산자 클래스*가 인덱스 메서드가 특정 데이터 타입을 다루는 데 필요한 연산의 집합을 식별합니다. 연산자 클래스라고 부르는 이유는 이것이 지정하는 것 중 하나가 인덱스와 함께 사용할 수 있는(즉 인덱스 스캔 조건으로 변환할 수 있는) `WHERE` 절 연산자의 집합이기 때문입니다. 연산자 클래스는 인덱스 메서드의 내부 작업에 필요하지만 인덱스와 함께 사용할 수 있는 `WHERE` 절 연산자에 직접 대응하지는 않는 *지원 함수*도 지정할 수 있습니다.

같은 데이터 타입과 인덱스 메서드에 대해 여러 연산자 클래스를 정의할 수 있습니다. 그렇게 하면 단일 데이터 타입에 대해 여러 인덱싱 의미 체계를 정의할 수 있습니다. 예를 들어 B-tree 인덱스는 다루는 각 데이터 타입에 대해 정렬 순서가 정의되어 있어야 합니다. 복소수 데이터 타입의 경우 복소수 절댓값으로 데이터를 정렬하는 B-tree 연산자 클래스 하나, 실수부로 정렬하는 또 다른 연산자 클래스 등이 있으면 유용할 수 있습니다. 보통 연산자 클래스 중 하나가 가장 일반적으로 유용한 것으로 여겨지며, 그 데이터 타입과 인덱스 메서드의 기본 연산자 클래스로 표시됩니다.

여러 인덱스 메서드에 같은 연산자 클래스 이름을 사용할 수 있지만(예를 들어 B-tree와 해시 인덱스 메서드에는 모두 `int4_ops`라는 연산자 클래스가 있습니다), 그런 각 클래스는 독립적인 개체이며 따로 정의해야 합니다.

## 36.16.2. 인덱스 메서드 전략 {#XINDEX-STRATEGIES}

연산자 클래스와 연관된 연산자는 "전략 번호"로 식별되며, 이 번호는 연산자 클래스의 문맥에서 각 연산자의 의미를 식별하는 역할을 합니다. 예를 들어 B-tree는 키에 작은 것에서 큰 것으로의 엄격한 순서를 부여하므로, "보다 작음"과 "크거나 같음" 같은 연산자가 B-tree와 관련하여 의미가 있습니다. PostgreSQL은 사용자가 연산자를 정의할 수 있게 하므로, PostgreSQL은 연산자의 이름(예: `<`나 `>=`)을 보고 어떤 종류의 비교인지 알 수 없습니다. 대신 인덱스 메서드는 일반화된 연산자로 생각할 수 있는 "전략"의 집합을 정의합니다. 각 연산자 클래스는 특정 데이터 타입과 인덱스 의미의 해석에 대해 각 전략에 어떤 실제 연산자가 대응하는지 지정합니다.

B-tree 인덱스 메서드는 [표 36.3](#XINDEX-BTREE-STRAT-TABLE)에 나와 있는 다섯 가지 전략을 정의합니다.

<a id="XINDEX-BTREE-STRAT-TABLE"></a>**표 36.3. B-Tree 전략**

| 연산 | 전략 번호 |
| --- | --- |
| 보다 작음 | 1 |
| 작거나 같음 | 2 |
| 같음 | 3 |
| 크거나 같음 | 4 |
| 보다 큼 | 5 |

해시 인덱스는 동등 비교만 지원하므로, [표 36.4](#XINDEX-HASH-STRAT-TABLE)에 나와 있는 전략 하나만 사용합니다.

<a id="XINDEX-HASH-STRAT-TABLE"></a>**표 36.4. 해시 전략**

| 연산 | 전략 번호 |
| --- | --- |
| 같음 | 1 |

GiST 인덱스는 더 유연합니다. 고정된 전략 집합이 아예 없습니다. 대신 각 특정 GiST 연산자 클래스의 "일관성(consistency)" 지원 루틴이 전략 번호를 원하는 대로 해석합니다. 예를 들어 내장 GiST 인덱스 연산자 클래스 중 여럿은 2차원 기하 객체를 인덱싱하며, [표 36.5](#XINDEX-RTREE-STRAT-TABLE)에 나와 있는 "R-tree" 전략을 제공합니다. 이 중 네 개는 진정한 2차원 테스트(겹침, 같음, 포함함, 포함됨)이고, 네 개는 X 방향만 고려하며, 나머지 네 개는 Y 방향으로 같은 테스트를 제공합니다.

<a id="XINDEX-RTREE-STRAT-TABLE"></a>**표 36.5. GiST 2차원 "R-tree" 전략**

| 연산 | 전략 번호 |
| --- | --- |
| 완전히 왼쪽에 있음 | 1 |
| 오른쪽으로 벗어나지 않음 | 2 |
| 겹침 | 3 |
| 왼쪽으로 벗어나지 않음 | 4 |
| 완전히 오른쪽에 있음 | 5 |
| 동일함 | 6 |
| 포함함 | 7 |
| 포함됨 | 8 |
| 위로 벗어나지 않음 | 9 |
| 완전히 아래에 있음 | 10 |
| 완전히 위에 있음 | 11 |
| 아래로 벗어나지 않음 | 12 |

SP-GiST 인덱스는 유연성 면에서 GiST 인덱스와 비슷합니다. 고정된 전략 집합이 없습니다. 대신 각 연산자 클래스의 지원 루틴이 연산자 클래스의 정의에 따라 전략 번호를 해석합니다. 예를 들어 점에 대한 내장 연산자 클래스가 사용하는 전략 번호는 [표 36.6](#XINDEX-SPGIST-POINT-STRAT-TABLE)에 나와 있습니다.

<a id="XINDEX-SPGIST-POINT-STRAT-TABLE"></a>**표 36.6. SP-GiST 점 전략**

| 연산 | 전략 번호 |
| --- | --- |
| 완전히 왼쪽에 있음 | 1 |
| 완전히 오른쪽에 있음 | 5 |
| 동일함 | 6 |
| 포함됨 | 8 |
| 완전히 아래에 있음 | 10 |
| 완전히 위에 있음 | 11 |

GIN 인덱스도 고정된 전략 집합이 없다는 점에서 GiST 및 SP-GiST 인덱스와 비슷합니다. 대신 각 연산자 클래스의 지원 루틴이 연산자 클래스의 정의에 따라 전략 번호를 해석합니다. 예를 들어 배열에 대한 내장 연산자 클래스가 사용하는 전략 번호는 [표 36.7](#XINDEX-GIN-ARRAY-STRAT-TABLE)에 나와 있습니다.

<a id="XINDEX-GIN-ARRAY-STRAT-TABLE"></a>**표 36.7. GIN 배열 전략**

| 연산 | 전략 번호 |
| --- | --- |
| 겹침 | 1 |
| 포함함 | 2 |
| 포함됨 | 3 |
| 같음 | 4 |

BRIN 인덱스도 고정된 전략 집합이 없다는 점에서 GiST, SP-GiST, GIN 인덱스와 비슷합니다. 대신 각 연산자 클래스의 지원 루틴이 연산자 클래스의 정의에 따라 전략 번호를 해석합니다. 예를 들어 내장 `Minmax` 연산자 클래스가 사용하는 전략 번호는 [표 36.8](#XINDEX-BRIN-MINMAX-STRAT-TABLE)에 나와 있습니다.

<a id="XINDEX-BRIN-MINMAX-STRAT-TABLE"></a>**표 36.8. BRIN Minmax 전략**

| 연산 | 전략 번호 |
| --- | --- |
| 보다 작음 | 1 |
| 작거나 같음 | 2 |
| 같음 | 3 |
| 크거나 같음 | 4 |
| 보다 큼 | 5 |

위에 나열한 연산자는 모두 불리언 값을 반환한다는 점에 주목하세요. 실제로 인덱스 메서드 검색 연산자로 정의된 모든 연산자는 `boolean` 타입을 반환해야 합니다. 인덱스와 함께 사용하려면 `WHERE` 절의 최상위 수준에 나타나야 하기 때문입니다. (일부 인덱스 접근 메서드는 보통 불리언 값을 반환하지 않는 *순서 지정 연산자*도 지원합니다. 그 기능은 [36.16.7절](#XINDEX-ORDERING-OPS)에서 다룹니다.)

## 36.16.3. 인덱스 메서드 지원 루틴 {#XINDEX-SUPPORT}

전략만으로는 보통 시스템이 인덱스를 사용하는 방법을 알아내기에 충분한 정보가 되지 않습니다. 실제로 인덱스 메서드가 동작하려면 추가 지원 루틴이 필요합니다. 예를 들어 B-tree 인덱스 메서드는 두 키를 비교하여 하나가 다른 것보다 큰지, 같은지, 작은지 판단할 수 있어야 합니다. 마찬가지로 해시 인덱스 메서드는 키 값의 해시 코드를 계산할 수 있어야 합니다. 이 연산들은 SQL 명령의 조건에 사용되는 연산자에 대응하지 않습니다. 인덱스 메서드가 내부적으로 사용하는 관리용 루틴입니다.

전략과 마찬가지로 연산자 클래스는 주어진 데이터 타입과 의미 해석에 대해 어떤 특정 함수가 이 각각의 역할을 해야 하는지 식별합니다. 인덱스 메서드는 필요한 함수의 집합을 정의하고, 연산자 클래스는 인덱스 메서드가 지정한 "지원 함수 번호"에 함수를 할당하여 사용할 올바른 함수를 식별합니다.

또한 일부 연산자 클래스에서는 사용자가 동작을 제어하는 매개변수를 지정할 수 있습니다. 각 내장 인덱스 접근 메서드에는 연산자 클래스별 매개변수 집합을 정의하는 선택적 `options` 지원 함수가 있습니다.

B-tree는 비교 지원 함수를 필요로 하며, [표 36.9](#XINDEX-BTREE-SUPPORT-TABLE)에 나와 있는 것처럼 연산자 클래스 작성자의 선택에 따라 추가 지원 함수 네 개를 제공할 수 있습니다. 이 지원 함수들의 요구 사항은 [65.1.3절](https://www.postgresql.org/docs/19/btree.html#BTREE-SUPPORT-FUNCS)에서 더 자세히 설명합니다.

<a id="XINDEX-BTREE-SUPPORT-TABLE"></a>**표 36.9. B-Tree 지원 함수**

| 함수 | 지원 번호 |
| --- | --- |
| 두 키를 비교하여, 첫 번째 키가 두 번째 키보다 작은지, 같은지, 큰지를 나타내는 0보다 작은 정수, 0, 0보다 큰 정수를 반환합니다 | 1 |
| C에서 호출할 수 있는 정렬 지원 함수의 주소를 반환합니다(선택 사항) | 2 |
| 테스트 값을 기준 값에 오프셋을 더하거나 뺀 값과 비교하고, 비교 결과에 따라 true나 false를 반환합니다(선택 사항) | 3 |
| 이 연산자 클래스를 사용하는 인덱스에 btree 중복 제거 최적화를 적용해도 안전한지 판단합니다(선택 사항) | 4 |
| 이 연산자 클래스에 고유한 옵션을 정의합니다(선택 사항) | 5 |
| C에서 호출할 수 있는 건너뛰기 지원 함수의 주소를 반환합니다(선택 사항) | 6 |

해시 인덱스는 지원 함수 하나를 필요로 하며, [표 36.10](#XINDEX-HASH-SUPPORT-TABLE)에 나와 있는 것처럼 연산자 클래스 작성자의 선택에 따라 추가로 두 개를 제공할 수 있습니다.

<a id="XINDEX-HASH-SUPPORT-TABLE"></a>**표 36.10. 해시 지원 함수**

| 함수 | 지원 번호 |
| --- | --- |
| 키의 32비트 해시 값을 계산합니다 | 1 |
| 64비트 솔트가 주어지면 키의 64비트 해시 값을 계산합니다. 솔트가 0이면 결과의 하위 32비트는 함수 1이 계산했을 값과 일치해야 합니다(선택 사항) | 2 |
| 이 연산자 클래스에 고유한 옵션을 정의합니다(선택 사항) | 3 |

GiST 인덱스에는 [표 36.11](#XINDEX-GIST-SUPPORT-TABLE)에 나와 있는 것처럼 지원 함수가 열두 개 있으며, 그중 일곱 개는 선택 사항입니다. (자세한 정보는 [65.2절](https://www.postgresql.org/docs/19/gist.html)을 참고하세요.)

<a id="XINDEX-GIST-SUPPORT-TABLE"></a>**표 36.11. GiST 지원 함수**

| 함수 | 설명 | 지원 번호 |
| --- | --- | --- |
| `consistent` | 키가 쿼리 조건을 충족하는지 판단합니다 | 1 |
| `union` | 키 집합의 합집합을 계산합니다 | 2 |
| `compress` | 키 또는 인덱싱할 값의 압축된 표현을 계산합니다(선택 사항) | 3 |
| `decompress` | 압축된 키의 압축 해제된 표현을 계산합니다(선택 사항) | 4 |
| `penalty` | 주어진 하위 트리의 키를 가진 하위 트리에 새 키를 삽입하는 것에 대한 페널티를 계산합니다 | 5 |
| `picksplit` | 페이지의 어떤 항목을 새 페이지로 옮길지 결정하고, 결과로 생기는 페이지의 합집합 키를 계산합니다 | 6 |
| `same` | 두 키를 비교하여 같으면 true를 반환합니다 | 7 |
| `distance` | 키에서 쿼리 값까지의 거리를 결정합니다(선택 사항) | 8 |
| `fetch` | 인덱스 전용 스캔을 위해 압축된 키의 원래 표현을 계산합니다(선택 사항) | 9 |
| `options` | 이 연산자 클래스에 고유한 옵션을 정의합니다(선택 사항) | 10 |
| `sortsupport` | 빠른 인덱스 빌드에 사용할 정렬 비교자를 제공합니다(선택 사항) | 11 |
| `translate_cmptype` | 비교 타입을 연산자 클래스가 사용하는 전략 번호로 변환합니다(선택 사항) | 12 |

SP-GiST 인덱스에는 [표 36.12](#XINDEX-SPGIST-SUPPORT-TABLE)에 나와 있는 것처럼 지원 함수가 여섯 개 있으며, 그중 하나는 선택 사항입니다. (자세한 정보는 [65.3절](https://www.postgresql.org/docs/19/spgist.html)을 참고하세요.)

<a id="XINDEX-SPGIST-SUPPORT-TABLE"></a>**표 36.12. SP-GiST 지원 함수**

| 함수 | 설명 | 지원 번호 |
| --- | --- | --- |
| `config` | 연산자 클래스에 관한 기본 정보를 제공합니다 | 1 |
| `choose` | 새 값을 내부 튜플에 삽입하는 방법을 결정합니다 | 2 |
| `picksplit` | 값 집합을 분할하는 방법을 결정합니다 | 3 |
| `inner_consistent` | 쿼리를 위해 어떤 하위 파티션을 검색해야 하는지 결정합니다 | 4 |
| `leaf_consistent` | 키가 쿼리 조건을 충족하는지 판단합니다 | 5 |
| `options` | 이 연산자 클래스에 고유한 옵션을 정의합니다(선택 사항) | 6 |

GIN 인덱스에는 [표 36.13](#XINDEX-GIN-SUPPORT-TABLE)에 나와 있는 것처럼 지원 함수가 일곱 개 있으며, 그중 네 개는 선택 사항입니다. (자세한 정보는 [65.4절](https://www.postgresql.org/docs/19/gin.html)을 참고하세요.)

<a id="XINDEX-GIN-SUPPORT-TABLE"></a>**표 36.13. GIN 지원 함수**

| 함수 | 설명 | 지원 번호 |
| --- | --- | --- |
| `compare` | 두 키를 비교하여, 첫 번째 키가 두 번째 키보다 작은지, 같은지, 큰지를 나타내는 0보다 작은 정수, 0, 0보다 큰 정수를 반환합니다 | 1 |
| `extractValue` | 인덱싱할 값에서 키를 추출합니다 | 2 |
| `extractQuery` | 쿼리 조건에서 키를 추출합니다 | 3 |
| `consistent` | 값이 쿼리 조건과 일치하는지 판단합니다(불리언 변형)(지원 함수 6이 있으면 선택 사항) | 4 |
| `comparePartial` | 쿼리의 부분 키와 인덱스의 키를 비교하여, GIN이 이 인덱스 항목을 무시해야 하는지, 일치하는 것으로 취급해야 하는지, 인덱스 스캔을 중지해야 하는지를 나타내는 0보다 작은 정수, 0, 0보다 큰 정수를 반환합니다(선택 사항) | 5 |
| `triConsistent` | 값이 쿼리 조건과 일치하는지 판단합니다(3값 변형)(지원 함수 4가 있으면 선택 사항) | 6 |
| `options` | 이 연산자 클래스에 고유한 옵션을 정의합니다(선택 사항) | 7 |

BRIN 인덱스에는 [표 36.14](#XINDEX-BRIN-SUPPORT-TABLE)에 나와 있는 것처럼 기본 지원 함수가 다섯 개 있으며, 그중 하나는 선택 사항입니다. 기본 함수의 일부 버전에는 추가 지원 함수를 제공해야 합니다. (자세한 정보는 [65.5.3절](https://www.postgresql.org/docs/19/brin.html#BRIN-EXTENSIBILITY)을 참고하세요.)

<a id="XINDEX-BRIN-SUPPORT-TABLE"></a>**표 36.14. BRIN 지원 함수**

| 함수 | 설명 | 지원 번호 |
| --- | --- | --- |
| `opcInfo` | 인덱싱된 열의 요약 데이터를 설명하는 내부 정보를 반환합니다 | 1 |
| `add_value` | 기존 요약 인덱스 튜플에 새 값을 추가합니다 | 2 |
| `consistent` | 값이 쿼리 조건과 일치하는지 판단합니다 | 3 |
| `union` | 두 요약 튜플의 합집합을 계산합니다 | 4 |
| `options` | 이 연산자 클래스에 고유한 옵션을 정의합니다(선택 사항) | 5 |

검색 연산자와 달리 지원 함수는 특정 인덱스 메서드가 기대하는 데이터 타입을 반환합니다. 예를 들어 B-tree의 비교 함수의 경우 부호 있는 정수입니다. 각 지원 함수에 대한 인수의 개수와 타입도 마찬가지로 인덱스 메서드에 따라 다릅니다. B-tree와 해시의 경우 비교 지원 함수와 해싱 지원 함수는 연산자 클래스에 포함된 연산자와 같은 입력 데이터 타입을 받지만, 대부분의 GiST, SP-GiST, GIN, BRIN 지원 함수에서는 그렇지 않습니다.

## 36.16.4. 예제 {#XINDEX-EXAMPLE}

이제 아이디어를 살펴보았으니, 약속한 새 연산자 클래스 생성 예를 보겠습니다. (이 예의 동작하는 사본은 소스 배포판의 `src/tutorial/complex.c`와 `src/tutorial/complex.sql`에서 찾을 수 있습니다.) 이 연산자 클래스는 복소수를 절댓값 순서로 정렬하는 연산자들을 캡슐화하므로 이름으로 `complex_abs_ops`를 선택합니다. 먼저 연산자 집합이 필요합니다. 연산자를 정의하는 절차는 [36.14절](xoper.md)에서 다루었습니다. B-tree에 대한 연산자 클래스의 경우 필요한 연산자는 다음과 같습니다.

-   절댓값 보다 작음(전략 1)

-   절댓값 작거나 같음(전략 2)

-   절댓값 같음(전략 3)

-   절댓값 크거나 같음(전략 4)

-   절댓값 보다 큼(전략 5)

관련된 비교 연산자 집합을 정의할 때 오류가 가장 적게 나는 방법은 먼저 B-tree 비교 지원 함수를 작성한 다음, 다른 함수들을 그 지원 함수를 감싸는 한 줄짜리 래퍼로 작성하는 것입니다. 이렇게 하면 특수한 경우에 일관되지 않은 결과를 얻을 가능성이 줄어듭니다. 이 접근 방식에 따라 먼저 다음과 같이 작성합니다.

```text
#define Mag(c)  ((c)->x*(c)->x + (c)->y*(c)->y)

static int
complex_abs_cmp_internal(Complex *a, Complex *b)
{
    double      amag = Mag(a),
                bmag = Mag(b);

    if (amag < bmag)
        return -1;
    if (amag > bmag)
        return 1;
    return 0;
}
```

이제 보다 작음 함수는 다음과 같은 모습입니다.

```text
PG_FUNCTION_INFO_V1(complex_abs_lt);

Datum
complex_abs_lt(PG_FUNCTION_ARGS)
{
    Complex    *a = (Complex *) PG_GETARG_POINTER(0);
    Complex    *b = (Complex *) PG_GETARG_POINTER(1);

    PG_RETURN_BOOL(complex_abs_cmp_internal(a, b) < 0);
}
```

나머지 네 함수는 내부 함수의 결과를 0과 비교하는 방식만 다릅니다.

다음으로 함수와 그 함수를 바탕으로 한 연산자를 SQL에 선언합니다.

```sql
CREATE FUNCTION complex_abs_lt(complex, complex) RETURNS bool
    AS 'filename', 'complex_abs_lt'
    LANGUAGE C IMMUTABLE STRICT;

CREATE OPERATOR < (
   leftarg = complex, rightarg = complex, procedure = complex_abs_lt,
   commutator = > , negator = >= ,
   restrict = scalarltsel, join = scalarltjoinsel
);
```

올바른 교환자 연산자와 부정자 연산자, 그리고 적절한 제한 선택도 함수와 조인 선택도 함수를 지정하는 것이 중요합니다. 그렇지 않으면 최적화기가 인덱스를 효과적으로 사용할 수 없습니다.

여기에서 알아 둘 만한 다른 사항은 다음과 같습니다.

-   예를 들어 이름이 `=`이고 두 피연산자 모두 `complex` 타입을 받는 연산자는 하나만 있을 수 있습니다. 이 경우에는 `complex`에 대한 다른 `=` 연산자가 없지만, 실용적인 데이터 타입을 만든다면 아마도 `=`가 (절댓값의 동등이 아니라) 복소수에 대한 보통의 동등 연산이기를 원할 것입니다. 그 경우 `complex_abs_eq`에는 다른 연산자 이름을 사용해야 합니다.

-   PostgreSQL은 인수 데이터 타입이 다르기만 하면 SQL 이름이 같은 함수들을 다룰 수 있지만, C는 주어진 이름을 가진 전역 함수를 하나만 다룰 수 있습니다. 따라서 C 함수의 이름을 `abs_eq`처럼 단순하게 지어서는 안 됩니다. 다른 데이터 타입의 함수와 충돌하지 않도록 보통 C 함수 이름에 데이터 타입 이름을 포함하는 것이 좋은 관행입니다.

-   PostgreSQL이 인수 데이터 타입으로 같은 이름의 다른 SQL 함수와 구별해 줄 것에 의존하여, 함수의 SQL 이름을 `abs_eq`로 할 수도 있었습니다. 예를 단순하게 유지하기 위해 함수가 C 수준과 SQL 수준에서 같은 이름을 갖게 합니다.

다음 단계는 B-tree에 필요한 지원 루틴을 등록하는 것입니다. 이를 구현하는 예제 C 코드는 연산자 함수가 들어 있는 같은 파일에 있습니다. 함수는 다음과 같이 선언합니다.

```sql
CREATE FUNCTION complex_abs_cmp(complex, complex)
    RETURNS integer
    AS 'filename'
    LANGUAGE C IMMUTABLE STRICT;
```

이제 필요한 연산자와 지원 루틴이 있으므로 마침내 연산자 클래스를 생성할 수 있습니다.

```sql
CREATE OPERATOR CLASS complex_abs_ops
    DEFAULT FOR TYPE complex USING btree AS
        OPERATOR        1       < ,
        OPERATOR        2       <= ,
        OPERATOR        3       = ,
        OPERATOR        4       >= ,
        OPERATOR        5       > ,
        FUNCTION        1       complex_abs_cmp(complex, complex);
```

이것으로 끝입니다! 이제 `complex` 열에 B-tree 인덱스를 생성하고 사용할 수 있습니다.

연산자 항목을 다음과 같이 더 자세하게 작성할 수도 있었습니다.

```text
        OPERATOR        1       < (complex, complex) ,
```

하지만 연산자가 연산자 클래스를 정의하는 대상과 같은 데이터 타입을 받을 때는 그렇게 할 필요가 없습니다.

위의 예는 이 새 연산자 클래스를 `complex` 데이터 타입의 기본 B-tree 연산자 클래스로 만들고 싶다고 가정합니다. 그렇지 않으면 `DEFAULT`라는 단어를 빼기만 하면 됩니다.

## 36.16.5. 연산자 클래스와 연산자 패밀리 {#XINDEX-OPFAMILY}

지금까지는 연산자 클래스가 하나의 데이터 타입만 다룬다고 암시적으로 가정했습니다. 특정 인덱스 열에는 확실히 하나의 데이터 타입만 있을 수 있지만, 인덱싱된 열을 다른 데이터 타입의 값과 비교하는 연산을 인덱싱하는 것이 유용한 경우가 많습니다. 또한 연산자 클래스와 관련하여 데이터 타입 간 연산자가 쓸모가 있다면, 다른 데이터 타입에도 관련된 자체 연산자 클래스가 있는 경우가 많습니다. 관련 클래스 사이의 연결을 명시적으로 만드는 것이 도움이 됩니다. 이는 플래너가 SQL 쿼리를 최적화하는 데 도움이 될 수 있기 때문입니다(특히 B-tree 연산자 클래스의 경우인데, 플래너에는 이를 다루는 방법에 관한 지식이 매우 많이 들어 있기 때문입니다).

이러한 필요를 처리하기 위해 PostgreSQL은 *연산자 패밀리*라는 개념을 사용합니다. 연산자 패밀리에는 하나 이상의 연산자 클래스가 들어 있으며, 패밀리 전체에 속하지만 패밀리 안의 어떤 단일 클래스에도 속하지 않는 인덱싱 가능한 연산자와 그에 대응하는 지원 함수도 들어 있을 수 있습니다. 그런 연산자와 함수는 특정 클래스에 묶여 있는 것과 대조적으로 패밀리 안에서 "느슨하다"고 합니다. 보통 각 연산자 클래스에는 단일 데이터 타입 연산자가 들어 있고, 데이터 타입 간 연산자는 패밀리 안에서 느슨합니다.

연산자 패밀리의 모든 연산자와 함수는 호환되는 의미를 가져야 하며, 호환성 요구 사항은 인덱스 메서드가 정합니다. 따라서 왜 굳이 패밀리의 특정 부분 집합을 연산자 클래스로 골라내는지 궁금할 수 있습니다. 실제로 많은 목적에서 클래스 구분은 무의미하고 패밀리가 유일하게 의미 있는 묶음입니다. 연산자 클래스를 정의하는 이유는 특정 인덱스를 지원하는 데 패밀리의 얼마만큼이 필요한지 지정하기 때문입니다. 연산자 클래스를 사용하는 인덱스가 있으면 인덱스를 삭제하지 않고는 그 연산자 클래스를 삭제할 수 없습니다. 하지만 연산자 패밀리의 다른 부분, 즉 다른 연산자 클래스와 느슨한 연산자는 삭제할 수 있습니다. 따라서 연산자 클래스는 특정 데이터 타입에 대한 인덱스를 다루는 데 합리적으로 필요한 최소한의 연산자와 함수 집합이 들어 있도록 지정해야 하며, 관련되어 있지만 필수적이지 않은 연산자는 연산자 패밀리의 느슨한 구성원으로 추가할 수 있습니다.

예를 들어 PostgreSQL에는 내장 B-tree 연산자 패밀리 `integer_ops`가 있으며, 여기에는 각각 `bigint`(`int8`), `integer`(`int4`), `smallint`(`int2`) 열에 대한 인덱스를 위한 연산자 클래스 `int8_ops`, `int4_ops`, `int2_ops`가 포함됩니다. 이 패밀리에는 이 타입 중 어느 둘이든 비교할 수 있게 하는 데이터 타입 간 비교 연산자도 들어 있으므로, 이 타입 중 하나에 대한 인덱스를 다른 타입의 비교 값으로 검색할 수 있습니다. 다음 정의로 이 패밀리를 똑같이 만들 수 있습니다.

```sql
CREATE OPERATOR FAMILY integer_ops USING btree;

CREATE OPERATOR CLASS int8_ops
DEFAULT FOR TYPE int8 USING btree FAMILY integer_ops AS
  -- standard int8 comparisons
  OPERATOR 1 < ,
  OPERATOR 2 <= ,
  OPERATOR 3 = ,
  OPERATOR 4 >= ,
  OPERATOR 5 > ,
  FUNCTION 1 btint8cmp(int8, int8) ,
  FUNCTION 2 btint8sortsupport(internal) ,
  FUNCTION 3 in_range(int8, int8, int8, boolean, boolean) ,
  FUNCTION 4 btequalimage(oid) ,
  FUNCTION 6 btint8skipsupport(internal) ;

CREATE OPERATOR CLASS int4_ops
DEFAULT FOR TYPE int4 USING btree FAMILY integer_ops AS
  -- standard int4 comparisons
  OPERATOR 1 < ,
  OPERATOR 2 <= ,
  OPERATOR 3 = ,
  OPERATOR 4 >= ,
  OPERATOR 5 > ,
  FUNCTION 1 btint4cmp(int4, int4) ,
  FUNCTION 2 btint4sortsupport(internal) ,
  FUNCTION 3 in_range(int4, int4, int4, boolean, boolean) ,
  FUNCTION 4 btequalimage(oid) ,
  FUNCTION 6 btint4skipsupport(internal) ;

CREATE OPERATOR CLASS int2_ops
DEFAULT FOR TYPE int2 USING btree FAMILY integer_ops AS
  -- standard int2 comparisons
  OPERATOR 1 < ,
  OPERATOR 2 <= ,
  OPERATOR 3 = ,
  OPERATOR 4 >= ,
  OPERATOR 5 > ,
  FUNCTION 1 btint2cmp(int2, int2) ,
  FUNCTION 2 btint2sortsupport(internal) ,
  FUNCTION 3 in_range(int2, int2, int2, boolean, boolean) ,
  FUNCTION 4 btequalimage(oid) ,
  FUNCTION 6 btint2skipsupport(internal) ;

ALTER OPERATOR FAMILY integer_ops USING btree ADD
  -- cross-type comparisons int8 vs int2
  OPERATOR 1 < (int8, int2) ,
  OPERATOR 2 <= (int8, int2) ,
  OPERATOR 3 = (int8, int2) ,
  OPERATOR 4 >= (int8, int2) ,
  OPERATOR 5 > (int8, int2) ,
  FUNCTION 1 btint82cmp(int8, int2) ,

  -- cross-type comparisons int8 vs int4
  OPERATOR 1 < (int8, int4) ,
  OPERATOR 2 <= (int8, int4) ,
  OPERATOR 3 = (int8, int4) ,
  OPERATOR 4 >= (int8, int4) ,
  OPERATOR 5 > (int8, int4) ,
  FUNCTION 1 btint84cmp(int8, int4) ,

  -- cross-type comparisons int4 vs int2
  OPERATOR 1 < (int4, int2) ,
  OPERATOR 2 <= (int4, int2) ,
  OPERATOR 3 = (int4, int2) ,
  OPERATOR 4 >= (int4, int2) ,
  OPERATOR 5 > (int4, int2) ,
  FUNCTION 1 btint42cmp(int4, int2) ,

  -- cross-type comparisons int4 vs int8
  OPERATOR 1 < (int4, int8) ,
  OPERATOR 2 <= (int4, int8) ,
  OPERATOR 3 = (int4, int8) ,
  OPERATOR 4 >= (int4, int8) ,
  OPERATOR 5 > (int4, int8) ,
  FUNCTION 1 btint48cmp(int4, int8) ,

  -- cross-type comparisons int2 vs int8
  OPERATOR 1 < (int2, int8) ,
  OPERATOR 2 <= (int2, int8) ,
  OPERATOR 3 = (int2, int8) ,
  OPERATOR 4 >= (int2, int8) ,
  OPERATOR 5 > (int2, int8) ,
  FUNCTION 1 btint28cmp(int2, int8) ,

  -- cross-type comparisons int2 vs int4
  OPERATOR 1 < (int2, int4) ,
  OPERATOR 2 <= (int2, int4) ,
  OPERATOR 3 = (int2, int4) ,
  OPERATOR 4 >= (int2, int4) ,
  OPERATOR 5 > (int2, int4) ,
  FUNCTION 1 btint24cmp(int2, int4) ,

  -- cross-type in_range functions
  FUNCTION 3 in_range(int4, int4, int8, boolean, boolean) ,
  FUNCTION 3 in_range(int4, int4, int2, boolean, boolean) ,
  FUNCTION 3 in_range(int2, int2, int8, boolean, boolean) ,
  FUNCTION 3 in_range(int2, int2, int4, boolean, boolean) ;
```

이 정의가 연산자 전략 번호와 지원 함수 번호를 "오버로드"한다는 점에 주목하세요. 각 번호는 패밀리 안에서 여러 번 나타납니다. 특정 번호의 각 인스턴스가 서로 다른 입력 데이터 타입을 가지는 한 이는 허용됩니다. 두 입력 타입이 모두 연산자 클래스의 입력 타입과 같은 인스턴스는 그 연산자 클래스의 기본 연산자와 기본 지원 함수이며, 대부분의 경우 패밀리의 느슨한 구성원이 아니라 연산자 클래스의 일부로 선언해야 합니다.

B-tree 연산자 패밀리에서는 [65.1.2절](https://www.postgresql.org/docs/19/btree.html#BTREE-BEHAVIOR)에 자세히 명시된 것처럼 패밀리의 모든 연산자가 호환되는 방식으로 정렬해야 합니다. 패밀리의 각 연산자마다 그 연산자와 같은 두 입력 데이터 타입을 가진 지원 함수가 있어야 합니다. 패밀리는 완전한 것, 즉 데이터 타입의 각 조합에 대해 모든 연산자를 포함하는 것이 권장됩니다. 각 연산자 클래스에는 그 데이터 타입에 대한 타입 간이 아닌 연산자와 지원 함수만 포함해야 합니다.

여러 데이터 타입의 해시 연산자 패밀리를 만들려면 패밀리가 지원하는 각 데이터 타입에 대해 호환되는 해시 지원 함수를 생성해야 합니다. 여기에서 호환성이란 패밀리의 동등 연산자가 같다고 간주하는 임의의 두 값에 대해, 값의 타입이 다르더라도 함수들이 같은 해시 코드를 반환하는 것이 보장된다는 의미입니다. 타입들의 물리적 표현이 다르면 보통 이를 달성하기 어렵지만, 가능한 경우도 있습니다. 또한 연산자 패밀리에 나타나는 한 데이터 타입의 값을 암시적 캐스트나 바이너리 강제 변환 캐스트를 통해 역시 연산자 패밀리에 나타나는 다른 데이터 타입으로 캐스트해도 계산된 해시 값이 변경되어서는 안 됩니다. 지원 함수는 동등 연산자마다 하나가 아니라 데이터 타입마다 하나뿐이라는 점에 주목하세요. 패밀리는 완전한 것, 즉 데이터 타입의 각 조합에 대해 동등 연산자를 제공하는 것이 권장됩니다. 각 연산자 클래스에는 그 데이터 타입에 대한 타입 간이 아닌 동등 연산자와 지원 함수만 포함해야 합니다.

GiST, SP-GiST, GIN 인덱스에는 데이터 타입 간 연산에 관한 명시적인 개념이 없습니다. 지원되는 연산자의 집합은 주어진 연산자 클래스의 기본 지원 함수가 처리할 수 있는 것이면 무엇이든 됩니다.

BRIN에서는 요구 사항이 연산자 클래스를 제공하는 프레임워크에 따라 다릅니다. `minmax`를 바탕으로 한 연산자 클래스의 경우 필요한 동작은 B-tree 연산자 패밀리와 같습니다. 패밀리의 모든 연산자는 호환되는 방식으로 정렬해야 하며, 캐스트가 관련 정렬 순서를 변경해서는 안 됩니다.

!!! note "Note"

    PostgreSQL 8.3 이전에는 연산자 패밀리라는 개념이 없었으므로, 인덱스와 함께 사용하려는 데이터 타입 간 연산자를 인덱스의 연산자 클래스에 직접 묶어야 했습니다. 이 접근 방식은 여전히 동작하지만, 인덱스의 의존성을 너무 넓게 만들고, 두 데이터 타입이 모두 같은 연산자 패밀리에 연산자를 가지고 있을 때 플래너가 데이터 타입 간 비교를 더 효과적으로 처리할 수 있으므로 사용 중단되었습니다.

## 36.16.6. 연산자 클래스에 대한 시스템 의존성 {#XINDEX-OPCLASS-DEPENDENCIES}

PostgreSQL은 연산자를 인덱스와 함께 사용할 수 있는지뿐만 아니라 더 많은 방식으로 연산자의 속성을 추론하는 데 연산자 클래스를 사용합니다. 따라서 데이터 타입의 열을 인덱싱할 생각이 없더라도 연산자 클래스를 생성하고 싶을 수 있습니다.

특히 값의 비교와 정렬이 필요한 `ORDER BY`와 `DISTINCT` 같은 SQL 기능이 있습니다. 사용자 정의 데이터 타입에 이 기능들을 구현하기 위해 PostgreSQL은 그 데이터 타입의 기본 B-tree 연산자 클래스를 찾습니다. 이 연산자 클래스의 "같음" 구성원이 `GROUP BY`와 `DISTINCT`를 위한 값의 동등에 관한 시스템의 개념을 정의하고, 연산자 클래스가 부여하는 정렬 순서가 기본 `ORDER BY` 순서를 정의합니다.

데이터 타입에 기본 B-tree 연산자 클래스가 없으면 시스템은 기본 해시 연산자 클래스를 찾습니다. 하지만 그런 종류의 연산자 클래스는 동등만 제공하므로 정렬은 지원하지 못하고 그룹화만 지원할 수 있습니다.

데이터 타입에 기본 연산자 클래스가 없을 때 그 데이터 타입에 이 SQL 기능들을 사용하려고 하면 "could not identify an ordering operator"와 같은 오류가 발생합니다.

!!! note "Note"

    PostgreSQL 7.4 이전 버전에서는 정렬 및 그룹화 작업이 `=`, `<`, `>`라는 이름의 연산자를 암시적으로 사용했습니다. 기본 연산자 클래스에 의존하는 새로운 동작은 특정 이름을 가진 연산자의 동작에 관해 어떤 가정도 하지 않아도 되게 해 줍니다.

기본값이 아닌 B-tree 연산자 클래스로 정렬하려면 `USING` 옵션에 그 클래스의 보다 작음 연산자를 지정하면 됩니다. 예를 들면 다음과 같습니다.

```sql
SELECT * FROM mytable ORDER BY somecol USING ~<~;
```

또는 `USING`에 클래스의 보다 큼 연산자를 지정하면 내림차순 정렬이 선택됩니다.

사용자 정의 타입의 배열 비교도 그 타입의 기본 B-tree 연산자 클래스가 정의하는 의미에 의존합니다. 기본 B-tree 연산자 클래스는 없지만 기본 해시 연산자 클래스가 있으면, 배열 동등은 지원되지만 순서 비교는 지원되지 않습니다.

데이터 타입에 관한 지식이 더욱 많이 필요한 또 다른 SQL 기능은 윈도우 함수의 `RANGE offset PRECEDING`/`FOLLOWING` 프레임 옵션입니다([4.2.8절](sql-expressions.md#SYNTAX-WINDOW-FUNCTIONS) 참고). 다음과 같은 쿼리의 경우

```sql
SELECT sum(x) OVER (ORDER BY x RANGE BETWEEN 5 PRECEDING AND 10 FOLLOWING)
  FROM mytable;
```

`x`로 정렬하는 방법을 아는 것만으로는 충분하지 않습니다. 현재 윈도우 프레임의 경계를 식별하려면 데이터베이스가 현재 행의 `x` 값에서 "5를 빼거나" "10을 더하는" 방법도 이해해야 합니다. 그 결과로 얻은 경계를 다른 행의 `x` 값과 비교하는 것은 `ORDER BY` 순서를 정의하는 B-tree 연산자 클래스가 제공하는 비교 연산자를 사용하여 할 수 있습니다. 하지만 덧셈 연산자와 뺄셈 연산자는 연산자 클래스의 일부가 아닌데, 어느 것을 사용해야 할까요? 정렬 순서가 다르면(B-tree 연산자 클래스가 다르면) 다른 동작이 필요할 수 있으므로, 그 선택을 고정해 두는 것은 바람직하지 않습니다. 따라서 B-tree 연산자 클래스는 그 정렬 순서에 맞는 덧셈과 뺄셈 동작을 캡슐화하는 *in_range* 지원 함수를 지정할 수 있습니다. `RANGE` 절에서 오프셋으로 사용하기에 의미 있는 데이터 타입이 둘 이상인 경우에는 in_range 지원 함수를 둘 이상 제공할 수도 있습니다. 윈도우의 `ORDER BY` 절과 연관된 B-tree 연산자 클래스에 일치하는 in_range 지원 함수가 없으면, `RANGE offset PRECEDING`/`FOLLOWING` 옵션은 지원되지 않습니다.

또 다른 중요한 점은 해시 연산자 패밀리에 나타나는 동등 연산자가 해시 조인, 해시 집계, 관련 최적화의 후보라는 것입니다. 해시 연산자 패밀리는 사용할 해시 함수를 식별하므로 여기에서 필수적입니다.

## 36.16.7. 정렬 연산자 {#XINDEX-ORDERING-OPS}

일부 인덱스 접근 메서드(현재는 GiST와 SP-GiST만)는 *순서 지정 연산자*라는 개념을 지원합니다. 지금까지 다룬 것은 *검색 연산자*입니다. 검색 연산자는 `WHERE indexed_column operator constant`를 충족하는 모든 행을 찾기 위해 인덱스를 검색할 수 있는 연산자입니다. 일치하는 행이 어떤 순서로 반환될지에 관해서는 아무것도 약속하지 않는다는 점에 유의하세요. 이와 대조적으로 순서 지정 연산자는 반환될 수 있는 행의 집합을 제한하지 않고, 대신 그 순서를 결정합니다. 순서 지정 연산자는 `ORDER BY indexed_column operator constant`가 나타내는 순서로 행을 반환하도록 인덱스를 스캔할 수 있는 연산자입니다. 순서 지정 연산자를 그렇게 정의하는 이유는, 연산자가 거리를 측정하는 것이면 최근접 이웃 검색을 지원하기 때문입니다. 예를 들어 다음과 같은 쿼리는

```sql
SELECT * FROM places ORDER BY location <-> point '(101,456)' LIMIT 10;
```

주어진 대상 지점에 가장 가까운 열 곳을 찾습니다. `<->`가 순서 지정 연산자이므로 위치 열에 대한 GiST 인덱스는 이를 효율적으로 수행할 수 있습니다.

검색 연산자는 불리언 결과를 반환해야 하지만, 순서 지정 연산자는 보통 거리를 위한 float나 numeric 같은 다른 타입을 반환합니다. 이 타입은 보통 인덱싱되는 데이터 타입과 같지 않습니다. 서로 다른 데이터 타입의 동작에 관한 가정을 고정해 두지 않기 위해, 순서 지정 연산자의 정의에는 결과 데이터 타입의 정렬 순서를 지정하는 B-tree 연산자 패밀리의 이름을 지정해야 합니다. 이전 절에서 말한 것처럼 B-tree 연산자 패밀리는 순서에 관한 PostgreSQL의 개념을 정의하므로, 이는 자연스러운 표현입니다. 점 `<->` 연산자는 `float8`을 반환하므로, 연산자 클래스 생성 명령에서 다음과 같이 지정할 수 있습니다.

```text
OPERATOR 15    <-> (point, point) FOR ORDER BY float_ops
```

여기에서 `float_ops`는 `float8`에 대한 연산을 포함하는 내장 연산자 패밀리입니다. 이 선언은 인덱스가 `<->` 연산자의 값이 증가하는 순서로 행을 반환할 수 있음을 나타냅니다.

## 36.16.8. 연산자 클래스의 특수 기능 {#XINDEX-OPCLASS-FEATURES}

아직 다루지 않은 연산자 클래스의 특수 기능이 두 가지 있습니다. 주된 이유는 가장 흔히 사용되는 인덱스 메서드에서는 유용하지 않기 때문입니다.

보통 연산자를 연산자 클래스(또는 패밀리)의 구성원으로 선언하면, 인덱스 메서드가 그 연산자를 사용하는 `WHERE` 조건을 충족하는 행의 집합을 정확히 가져올 수 있다는 의미입니다. 예를 들어 다음은

```sql
SELECT * FROM table WHERE integer_column < 4;
```

정수 열에 대한 B-tree 인덱스로 정확히 충족할 수 있습니다. 하지만 인덱스가 일치하는 행에 대한 부정확한 안내로서 유용한 경우가 있습니다. 예를 들어 GiST 인덱스가 기하 객체의 경계 상자만 저장하면, 다각형과 같이 직사각형이 아닌 객체 사이의 겹침을 테스트하는 `WHERE` 조건을 정확히 충족할 수 없습니다. 그래도 인덱스를 사용하여 경계 상자가 대상 객체의 경계 상자와 겹치는 객체를 찾은 다음, 인덱스가 찾은 객체에 대해서만 정확한 겹침 테스트를 할 수 있습니다. 이런 상황에 해당하면 인덱스는 그 연산자에 대해 "손실이 있다"고 합니다. 손실이 있는 인덱스 검색은 행이 쿼리 조건을 실제로 충족할 수도 있고 그렇지 않을 수도 있을 때 인덱스 메서드가 *recheck* 플래그를 반환하게 하여 구현합니다. 그러면 핵심 시스템이 가져온 행에 대해 원래 쿼리 조건을 테스트하여 유효한 일치로 반환해야 하는지 확인합니다. 이 접근 방식은 인덱스가 필요한 모든 행과, 어쩌면 원래의 연산자 호출을 수행하여 제거할 수 있는 몇몇 추가 행을 반환하는 것이 보장되면 동작합니다. 손실이 있는 검색을 지원하는 인덱스 메서드(현재 GiST, SP-GiST, GIN)는 개별 연산자 클래스의 지원 함수가 recheck 플래그를 설정할 수 있게 하므로, 이는 본질적으로 연산자 클래스의 기능입니다.

인덱스에 다각형과 같은 복잡한 객체의 경계 상자만 저장하는 상황을 다시 생각해 보세요. 이 경우 인덱스 항목에 다각형 전체를 저장하는 것은 별로 가치가 없으며, `box` 타입의 더 단순한 객체만 저장하는 편이 낫습니다. 이 상황은 `CREATE OPERATOR CLASS`의 `STORAGE` 옵션으로 표현합니다. 다음과 같이 작성합니다.

```sql
CREATE OPERATOR CLASS polygon_ops
    DEFAULT FOR TYPE polygon USING gist AS
        ...
        STORAGE box;
```

현재는 GiST, SP-GiST, GIN, BRIN 인덱스 메서드만 열 데이터 타입과 다른 `STORAGE` 타입을 지원합니다. `STORAGE`를 사용할 때 GiST의 `compress`와 `decompress` 지원 루틴은 데이터 타입 변환을 처리해야 합니다. SP-GiST도 마찬가지로 저장 타입이 다르면 저장 타입으로 변환하는 `compress` 지원 함수가 필요합니다. SP-GiST 연산자 클래스가 데이터 가져오기도 지원하면, 역변환은 `consistent` 함수가 처리해야 합니다. GIN에서 `STORAGE` 타입은 "키" 값의 타입을 식별하며, 이는 보통 인덱싱되는 열의 타입과 다릅니다. 예를 들어 정수 배열 열에 대한 연산자 클래스의 키는 단순한 정수일 수 있습니다. GIN의 `extractValue`와 `extractQuery` 지원 루틴은 인덱싱된 값에서 키를 추출하는 일을 담당합니다. BRIN은 GIN과 비슷합니다. `STORAGE` 타입은 저장되는 요약 값의 타입을 식별하며, 연산자 클래스의 지원 프로시저가 요약 값을 올바르게 해석하는 일을 담당합니다.
