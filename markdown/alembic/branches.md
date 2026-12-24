<!-- 원문: https://alembic.sqlalchemy.org/en/latest/branches.html | Alembic 1.20.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 브랜치 다루기

**브랜치(branch)**는 마이그레이션 흐름에서 둘 이상의 버전이 같은 부모 마이그레이션을 조상으로 참조하는 지점을 나타냅니다. 브랜치는 각각 독립적으로 생성된 Alembic 리비전 파일이 들어 있는 두 갈래의 소스 트리를 하나로 병합할 때 자연스럽게 생깁니다. 이때 해결할 문제는 브랜치들을 하나의 변경 순서로 **병합**하여, 어느 소스 트리에서 구축된 데이터베이스든 똑같이 병합된 결과를 참조하도록 업그레이드할 수 있게 하는 것입니다. 브랜치가 존재하는 또 다른 시나리오는 직접 만드는 경우입니다. 마이그레이션 흐름의 어느 지점에서 서로 다른 일련의 마이그레이션을 독립적으로 관리하고 싶거나(예: 트리를 만듦), 루트에서 시작하여 기능별로 별도의 마이그레이션 흐름을 원하는 경우(예: *포리스트*)입니다. 가장 흔한 경우인 소스 병합에서 비롯된 브랜치를 병합하는 것부터 시작하여 이 모든 경우를 살펴봅니다.

[마이그레이션 스크립트 만들기](tutorial.md#create-migration)에서 시작한 “account 테이블” 예에서, 가장 기반이 되는 버전 `1975ea83b712`가 있고 이것이 두 번째 리비전 `ae1027a6acf`로 이어지며, 이 두 리비전의 마이그레이션 파일이 소스 저장소에 체크인되어 있다고 합시다. 이제 `shopping_cart`라는 다른 테이블의 리비전이 들어 있는 다른 코드 브랜치를 소스 저장소에 병합했다고 생각해 봅시다. 이 리비전은 `account`를 생성한 첫 번째 Alembic 리비전을 기준으로 만들어졌습니다. 두 번째 소스 트리를 가져온 뒤에는 `versions` 디렉터리에 새 파일 `27c6a30d7c24_add_shopping_cart_table.py`가 존재합니다. 이 파일과 `ae1027a6acf_add_a_column.py`는 모두 `1975ea83b712_add_account_table.py`를 “다운그레이드” 리비전으로 참조합니다. 그림으로 나타내면 다음과 같습니다:

```python
# main source tree:
1975ea83b712 (create account table) -> ae1027a6acf (add a column)

# branched source tree
1975ea83b712 (create account table) -> 27c6a30d7c24 (add shopping cart table)
```

위에서 `1975ea83b712`가 **브랜치 지점(branch point)**임을 알 수 있습니다. 서로 다른 두 버전이 모두 이것을 부모로 참조합니다. Alembic 명령 `branches`가 이 사실을 보여 줍니다:

```python
$ alembic branches --verbose
Rev: 1975ea83b712 (branchpoint)
Parent: <base>
Branches into: 27c6a30d7c24, ae1027a6acf
Path: foo/versions/1975ea83b712_add_account_table.py

    create account table

    Revision ID: 1975ea83b712
    Revises:
    Create Date: 2014-11-20 13:02:46.257104

             -> 27c6a30d7c24 (head), add shopping cart table
             -> ae1027a6acf (head), add a column
```

이력도 두 개의 `head` 항목과 `branchpoint`로 이를 보여 줍니다:

```python
$ alembic history
1975ea83b712 -> 27c6a30d7c24 (head), add shopping cart table
1975ea83b712 -> ae1027a6acf (head), add a column
<base> -> 1975ea83b712 (branchpoint), create account table
```

`alembic heads`를 사용하면 현재 head만 볼 수 있습니다:

```python
$ alembic heads --verbose
Rev: 27c6a30d7c24 (head)
Parent: 1975ea83b712
Path: foo/versions/27c6a30d7c24_add_shopping_cart_table.py

    add shopping cart table

    Revision ID: 27c6a30d7c24
    Revises: 1975ea83b712
    Create Date: 2014-11-20 13:03:11.436407

Rev: ae1027a6acf (head)
Parent: 1975ea83b712
Path: foo/versions/ae1027a6acf_add_a_column.py

    add a column

    Revision ID: ae1027a6acf
    Revises: 1975ea83b712
    Create Date: 2014-11-20 13:02:54.849677
```

일반적인 최종 대상인 `head`로 `upgrade`를 실행하려고 하면, Alembic은 더 이상 이를 모호하지 않은 명령으로 보지 않습니다. `head`가 둘 이상이므로 `upgrade` 명령은 더 많은 정보를 요구합니다:

```python
$ alembic upgrade head
  FAILED: Multiple head revisions are present for given argument 'head'; please specify a specific
  target revision, '<branchname>@head' to narrow to a specific head, or 'heads' for all heads
```

`upgrade` 명령은 업그레이드를 진행할 수 있는 몇 가지 옵션을 제시합니다. *어떤* head로 업그레이드할지 정보를 제공하거나, *모든* head로 한꺼번에 업그레이드하겠다고 지정하는 것입니다. 하지만 두 소스 트리가 병합되는 일반적인 경우에는 세 번째 옵션, 즉 이 브랜치들을 **병합**하는 방법을 택하게 됩니다.

## 브랜치 병합하기

Alembic 병합은 둘 이상의 “head” 파일을 하나로 연결하는 마이그레이션 파일입니다. 지금 있는 두 브랜치를 “트리” 구조라고 한다면, 이 병합 파일을 도입하면 “다이아몬드” 구조로 바뀝니다:

```python
                            -- ae1027a6acf -->
                           /                   \
<base> --> 1975ea83b712 -->                      --> mergepoint
                           \                   /
                            -- 27c6a30d7c24 -->
```

병합 파일은 `alembic merge`로 만듭니다. 이 명령에는 모든 head를 병합하겠다는 뜻의 `heads` 같은 인수를 전달할 수 있습니다. 또는 개별 리비전 번호를 차례로 전달할 수 있습니다:

```python
$ alembic merge -m "merge ae1 and 27c" ae1027 27c6a
  Generating /path/to/foo/versions/53fffde5ad5_merge_ae1_and_27c.py ... done
```

새 파일을 살펴보면 일반적인 마이그레이션 파일이며, 새로운 점은 `down_revision`이 두 리비전을 모두 가리킨다는 것뿐입니다:

```python
"""merge ae1 and 27c

Revision ID: 53fffde5ad5
Revises: ae1027a6acf, 27c6a30d7c24
Create Date: 2014-11-20 13:31:50.811663

"""

# revision identifiers, used by Alembic.
revision = '53fffde5ad5'
down_revision = ('ae1027a6acf', '27c6a30d7c24')
branch_labels = None

from alembic import op
import sqlalchemy as sa

def upgrade():
    pass

def downgrade():
    pass
```

이 파일은 일반적인 마이그레이션 파일이므로, 원한다면 다른 마이그레이션 파일처럼 `upgrade()`와 `downgrade()` 함수에 [`Operations`](ops.md#alembic.operations.Operations "alembic.operations.Operations") 지시자를 넣을 수 있습니다. 다만 여기에 넣는 지시는 병합된 두 브랜치 사이에 필요한 조정이 있을 때 그것을 처리하는 내용으로만 제한하는 것이 가장 좋습니다.

이제 `heads` 명령은 `versions/` 디렉터리의 여러 head가 새 head로 정리되었음을 보여 줍니다:

```python
$ alembic heads --verbose
Rev: 53fffde5ad5 (head) (mergepoint)
Merges: ae1027a6acf, 27c6a30d7c24
Path: foo/versions/53fffde5ad5_merge_ae1_and_27c.py

    merge ae1 and 27c

    Revision ID: 53fffde5ad5
    Revises: ae1027a6acf, 27c6a30d7c24
    Create Date: 2014-11-20 13:31:50.811663
```

이력도 병합 지점이 head가 되었다는 비슷한 결과를 보여 줍니다:

```python
$ alembic history
ae1027a6acf, 27c6a30d7c24 -> 53fffde5ad5 (head) (mergepoint), merge ae1 and 27c
1975ea83b712 -> ae1027a6acf, add a column
1975ea83b712 -> 27c6a30d7c24, add shopping cart table
<base> -> 1975ea83b712 (branchpoint), create account table
```

`head` 대상이 하나이므로 일반적인 `upgrade`를 진행할 수 있습니다:

```python
$ alembic upgrade head
INFO  [alembic.migration] Context impl PostgresqlImpl.
INFO  [alembic.migration] Will assume transactional DDL.
INFO  [alembic.migration] Running upgrade  -> 1975ea83b712, create account table
INFO  [alembic.migration] Running upgrade 1975ea83b712 -> 27c6a30d7c24, add shopping cart table
INFO  [alembic.migration] Running upgrade 1975ea83b712 -> ae1027a6acf, add a column
INFO  [alembic.migration] Running upgrade ae1027a6acf, 27c6a30d7c24 -> 53fffde5ad5, merge ae1 and 27c
```

병합의 동작 방식

업그레이드 과정은 **위상 정렬** 알고리즘을 사용하여 모든 마이그레이션 파일을 순회합니다. 마이그레이션 파일 목록을 연결 리스트가 아니라 **방향성 비순환 그래프**로 취급합니다. 이 순회의 시작점은 데이터베이스 안의 **현재 head**들이고, 끝점은 지정된 “head” 리비전 또는 리비전들입니다.

마이그레이션이 여러 head가 있는 지점을 지나갈 때, 그 시점의 `alembic_version` 테이블에는 head마다 하나씩 *여러* 행이 저장됩니다. 위의 마이그레이션 과정은 `alembic_version`에 대해 다음과 같은 SQL을 내보냅니다.

> ```sql
> -- Running upgrade  -> 1975ea83b712, create account table
> INSERT INTO alembic_version (version_num) VALUES ('1975ea83b712')
>
> -- Running upgrade 1975ea83b712 -> 27c6a30d7c24, add shopping cart table
> UPDATE alembic_version SET version_num='27c6a30d7c24' WHERE alembic_version.version_num = '1975ea83b712'
>
> -- Running upgrade 1975ea83b712 -> ae1027a6acf, add a column
> INSERT INTO alembic_version (version_num) VALUES ('ae1027a6acf')
>
> -- Running upgrade ae1027a6acf, 27c6a30d7c24 -> 53fffde5ad5, merge ae1 and 27c
> DELETE FROM alembic_version WHERE alembic_version.version_num = 'ae1027a6acf'
> UPDATE alembic_version SET version_num='53fffde5ad5' WHERE alembic_version.version_num = '27c6a30d7c24'
> ```

`27c6a30d7c24`와 `ae1027a6acf`가 모두 데이터베이스에 존재하는 시점에는 두 값이 모두 `alembic_version`에 있으며, 이제 이 테이블에는 두 개의 행이 있습니다. 이 두 버전까지만 업그레이드한 다음 멈추고 `alembic current`를 실행하면 다음과 같이 표시됩니다:

```python
$ alembic current --verbose
Current revision(s) for postgresql://scott:XXXXX@localhost/test:
Rev: ae1027a6acf
Parent: 1975ea83b712
Path: foo/versions/ae1027a6acf_add_a_column.py

    add a column

    Revision ID: ae1027a6acf
    Revises: 1975ea83b712
    Create Date: 2014-11-20 13:02:54.849677

Rev: 27c6a30d7c24
Parent: 1975ea83b712
Path: foo/versions/27c6a30d7c24_add_shopping_cart_table.py

    add shopping cart table

    Revision ID: 27c6a30d7c24
    Revises: 1975ea83b712
    Create Date: 2014-11-20 13:03:11.436407
```

`merge` 과정의 핵심 장점은 `ae1027a6acf` 버전에만 있던 데이터베이스와 `27c6a30d7c24` 버전에만 있던 데이터베이스에서 똑같이 잘 실행된다는 것입니다. 아직 적용되지 않은 버전이 무엇이든 병합 지점을 넘어가기 전에 적용됩니다. 이는 병합 파일은 물론 모든 Alembic 리비전 파일을 생각하는 방식을 알려 줍니다. 리비전 파일은 위상 정렬의 대상이 되는 집합 안의 “노드”로 간주되며, 각 “노드”는 모든 의존성이 충족될 때까지 넘어갈 수 없는 지점입니다.

Alembic이 병합 지점을 지원하기 전에는 서로 다른 head에 있는 데이터베이스를 조정하는 것이 사실상 불가능했습니다. head 파일을 수동으로 이어 붙이면 필연적으로 한 마이그레이션이 다른 마이그레이션보다 먼저 일어나게 되므로, 다른 마이그레이션 쪽에 있던 데이터베이스와 호환되지 않았습니다.

## 명시적 브랜치 다루기

`alembic upgrade` 명령은 여러 head를 다룰 때 병합 이외의 옵션도 있음을 알려 주었습니다. 조금 되돌아가서, head가 `ae1027a6acf`와 `27c6a30d7c24`뿐이던 상태라고 가정해 봅시다:

```python
$ alembic heads
27c6a30d7c24
ae1027a6acf
```

앞에서 `alembic upgrade head`를 실행했을 때, 병합하지 않고 진행하려면 `please specify a specific target revision, '<branchname>@head' to narrow to a specific head, or 'heads' for all heads`라고 제안하는 오류가 나왔습니다. 이 경우들을 살펴봅시다.

### 모든 head를 한꺼번에 참조하기

`heads` 식별자는 `head`와 매우 비슷하지만 *모든* head를 한꺼번에 명시적으로 참조한다는 점이 다릅니다. 즉, `ae1027a6acf`와 `27c6a30d7c24` 모두에 대해 동시에 작업을 수행하라고 Alembic에 지시하는 것과 같습니다. 새 데이터베이스에서 시작하여 `upgrade heads`를 실행하면 다음과 같습니다:

```python
$ alembic upgrade heads
INFO  [alembic.migration] Context impl PostgresqlImpl.
INFO  [alembic.migration] Will assume transactional DDL.
INFO  [alembic.migration] Running upgrade  -> 1975ea83b712, create account table
INFO  [alembic.migration] Running upgrade 1975ea83b712 -> ae1027a6acf, add a column
INFO  [alembic.migration] Running upgrade 1975ea83b712 -> 27c6a30d7c24, add shopping cart table
```

`heads`로 업그레이드했고 실제로 head가 둘 이상이므로, 이제 서로 다른 두 head가 `alembic_version` 테이블에 들어 있습니다. `alembic current`를 실행하면 이를 볼 수 있습니다:

```python
$ alembic current
ae1027a6acf (head)
27c6a30d7c24 (head)
```

즉, 지금 `alembic_version`에는 두 개의 행이 있습니다. 한 번에 한 단계씩 다운그레이드하면 Alembic은 하나의 브랜치만 남을 때까지 닫힌 브랜치를 하나씩 `alembic_version` 테이블에서 **삭제**합니다. 그런 다음 하나 남은 값을 이전 버전으로 계속 갱신합니다:

```python
$ alembic downgrade -1
INFO  [alembic.migration] Running downgrade ae1027a6acf -> 1975ea83b712, add a column

$ alembic current
27c6a30d7c24 (head)

$ alembic downgrade -1
INFO  [alembic.migration] Running downgrade 27c6a30d7c24 -> 1975ea83b712, add shopping cart table

$ alembic current
1975ea83b712 (branchpoint)

$ alembic downgrade -1
INFO  [alembic.migration] Running downgrade 1975ea83b712 -> , create account table

$ alembic current
```

### 특정 버전 참조하기

`upgrade`에 특정 버전 번호를 전달할 수 있습니다. Alembic은 이 버전이 의존하는 모든 리비전을 호출하고 그 이상은 호출하지 않습니다. 따라서 `27c6a30d7c24`나 `ae1027a6acf`로 특정하여 `upgrade`하면 `1975ea83b712`가 적용되는 것은 보장하지만, “형제” 버전의 적용은 보장하지 않습니다:

```python
$ alembic upgrade 27c6a
INFO  [alembic.migration] Running upgrade  -> 1975ea83b712, create account table
INFO  [alembic.migration] Running upgrade 1975ea83b712 -> 27c6a30d7c24, add shopping cart table
```

`1975ea83b712`와 `27c6a30d7c24`가 적용된 상태에서 `ae1027a6acf`는 추가로 한 단계일 뿐입니다:

```python
$ alembic upgrade ae102
INFO  [alembic.migration] Running upgrade 1975ea83b712 -> ae1027a6acf, add a column
```

### 브랜치 레이블 다루기

오래 유지되는 브랜치, 특히 다음 절에서 설명할 독립적인 브랜치가 있는 환경의 사용 사례를 위해 Alembic은 **브랜치 레이블** 개념을 지원합니다. 이는 새 식별자 `branch_labels`를 사용하여 마이그레이션 파일 안에 두는 문자열 값입니다. 예를 들어 “shopping cart” 브랜치를 “shoppingcart”라는 이름으로 참조하고 싶다면, `27c6a30d7c24_add_shopping_cart_table.py` 파일에 그 이름을 추가할 수 있습니다:

```python
"""add shopping cart table

"""

# revision identifiers, used by Alembic.
revision = '27c6a30d7c24'
down_revision = '1975ea83b712'
branch_labels = ('shoppingcart',)

# ...
```

`branch_labels` 어트리뷰트는 문자열 이름 또는 이름의 튜플을 나타내며, 이 리비전과 이 리비전의 모든 자손, 그리고 이전 브랜치 지점(여기서는 `1975ea83b712`)까지 이 리비전의 모든 조상에 적용됩니다. 이 리비전에 `shoppingcart` 레이블이 적용된 것을 볼 수 있습니다:

```python
$ alembic history
1975ea83b712 -> 27c6a30d7c24 (shoppingcart) (head), add shopping cart table
1975ea83b712 -> ae1027a6acf (head), add a column
<base> -> 1975ea83b712 (branchpoint), create account table
```

레이블이 적용되면 이제 `shoppingcart`라는 이름은 구체적으로 `27c6a30d7c24` 리비전의 별칭 역할을 합니다. `alembic show`로 이를 확인할 수 있습니다:

```python
$ alembic show shoppingcart
Rev: 27c6a30d7c24 (head)
Parent: 1975ea83b712
Branch names: shoppingcart
Path: foo/versions/27c6a30d7c24_add_shopping_cart_table.py

    add shopping cart table

    Revision ID: 27c6a30d7c24
    Revises: 1975ea83b712
    Create Date: 2014-11-20 13:03:11.436407
```

하지만 브랜치 레이블을 사용할 때는 보통 “branch at” 구문이라고 하는 구문으로 사용합니다. 이 구문을 사용하면 *특정* 브랜치를 기준으로 특정 리비전, 가령 “head” 리비전을 사용하겠다고 지정할 수 있습니다. 보통 여러 head가 있으면 `alembic upgrade head`로 참조할 수 없지만, `shoppingcart@head` 구문을 사용하면 이 head를 특정하여 참조할 수 *있습니다*:

```python
$ alembic upgrade shoppingcart@head
INFO  [alembic.migration] Running upgrade 1975ea83b712 -> 27c6a30d7c24, add shopping cart table
```

`shoppingcart@head` 구문은 여러 브랜치를 유지하면서 versions 디렉터리에 새 마이그레이션 파일을 추가하려 할 때 중요해집니다. `upgrade` 명령과 마찬가지로, 특정 부모 리비전을 지정하지 않고 여러 head가 있는 레이아웃에 새 리비전 파일을 추가하려 하면 익숙한 오류가 나옵니다:

```python
$ alembic revision -m "add a shopping cart column"
  FAILED: Multiple heads are present; please specify the head revision on
  which the new revision should be based, or perform a merge.
```

`alembic revision` 명령은 무엇을 해야 하는지 분명히 알려 줍니다. `shoppingcart` 브랜치에 특정하여 새 리비전을 추가하려면 `--head` 인수를 사용합니다. 특정 리비전 식별자 `27c6a30d7c24`를 쓰거나, 더 일반적으로 브랜치 이름 `shoppingcart@head`를 사용합니다:

```python
$ alembic revision -m "add a shopping cart column"  --head shoppingcart@head
  Generating /path/to/foo/versions/d747a8a8879_add_a_shopping_cart_column.py ... done
```

`alembic history`는 이제 두 파일이 모두 `shoppingcart` 브랜치에 속함을 보여 줍니다:

```python
$ alembic history
1975ea83b712 -> ae1027a6acf (head), add a column
27c6a30d7c24 -> d747a8a8879 (shoppingcart) (head), add a shopping cart column
1975ea83b712 -> 27c6a30d7c24 (shoppingcart), add shopping cart table
<base> -> 1975ea83b712 (branchpoint), create account table
```

이력 작업을 이 브랜치로만 제한할 수도 있습니다:

```python
$ alembic history -r shoppingcart:
27c6a30d7c24 -> d747a8a8879 (shoppingcart) (head), add a shopping cart column
1975ea83b712 -> 27c6a30d7c24 (shoppingcart), add shopping cart table
```

base부터 시작하는 `shoppingcart`의 전체 경로를 보려면 다음과 같이 합니다:

```python
$ alembic history -r :shoppingcart@head
27c6a30d7c24 -> d747a8a8879 (shoppingcart) (head), add a shopping cart column
1975ea83b712 -> 27c6a30d7c24 (shoppingcart), add shopping cart table
<base> -> 1975ea83b712 (branchpoint), create account table
```

“base” 쪽에서도 이 작업을 실행할 수 있지만 결과가 다릅니다:

```python
$ alembic history -r shoppingcart@base:
1975ea83b712 -> ae1027a6acf (head), add a column
27c6a30d7c24 -> d747a8a8879 (shoppingcart) (head), add a shopping cart column
1975ea83b712 -> 27c6a30d7c24 (shoppingcart), add shopping cart table
<base> -> 1975ea83b712 (branchpoint), create account table
```

끝점 없이 `shoppingcart@base`부터 나열하면 실제로는 `-r shoppingcart@base:heads`, 즉 모든 head의 축약형입니다. 그리고 `shoppingcart@base`는 `ae1027a6acf` 리비전과 공유하는 같은 “base”이므로 그 리비전도 목록에 나타납니다. `<branchname>@base` 구문은 다음 절에서 볼 수 있듯이 개별 base를 다룰 때 유용할 수 있습니다.

`<branchname>@head` 형식은 브랜치 이름 대신 리비전 번호와 함께 사용할 수도 있지만 덜 편리합니다. 레이블이 없는 `ae1027a6acf`를 포함하는 브랜치에 새 리비전을 추가하고 싶은데 이것이 이미 head가 아니라면, 다음과 같이 “`ae1027a6acf`를 포함하는 브랜치의 head”를 요청할 수 있습니다:

```python
$ alembic revision -m "add another account column" --head ae10@head
  Generating /path/to/foo/versions/55af2cb1c267_add_another_account_column.py ... done
```

### 더 많은 레이블 구문

레이블이 붙은 브랜치 자체가 여러 브랜치로 갈라지는 경우 `heads` 기호를 브랜치 레이블과 결합할 수 있습니다:

```python
$ alembic upgrade shoppingcart@heads
```

[상대 마이그레이션 식별자](tutorial.md#relative-migrations)에서 소개한 상대 식별자는 레이블과도 함께 동작합니다. 예를 들어 `shoppingcart@+2`로 업그레이드한다는 것은 “shoppingcart”의 현재 head에서 두 리비전 위로 업그레이드한다는 뜻입니다:

```python
$ alembic upgrade shoppingcart@+2
```

이런 방식은 이력에서도 동작합니다:

```python
$ alembic history -r current:shoppingcart@+2
```

더 새로운 `relnum+delta` 형식도 결합할 수 있습니다. 예를 들어 `shoppingcart`를 따라 head 두 리비전 전까지 나열하려면 다음과 같이 합니다:

```python
$ alembic history -r :shoppingcart@head-2
```

## 여러 Base 다루기

참고

여러 base 기능은 **같은 alembic_version 테이블을 공유하는** 여러 Alembic 버전 계통을 허용하기 위한 것입니다. 그래서 계통 안의 개별 리비전들이 서로 교차 의존성을 가질 수 있습니다. 하나의 프로젝트에 **별도의** alembic_version 테이블을 참조하는 **완전히 독립적인** 리비전 계통이 여러 개 있는 더 단순한 경우는 [하나의 .ini 파일에서 여러 Alembic 환경 실행하기](cookbook.md#multiple-environments)의 예를 참고하세요.

앞 절에서 여러 head가 있어도 `alembic upgrade`에는 문제가 없고, `alembic revision`에서는 새 리비전 파일을 어떤 “head”와 연결할지 지정할 수 있으며, 브랜치 레이블을 사용하면 이후 명령에서 사용할 이름을 브랜치에 할당할 수 있음을 보았습니다. 이제 이 모든 것을 합쳐 새로운 “base”, 즉 지금까지 다룬 account/shopping cart 리비전과 반쯤 독립적인 완전히 새로운 리비전 파일 트리를 만들어 봅시다. 이 새 트리는 “networking”과 관련된 데이터베이스 테이블을 다룹니다.

### 여러 버전 디렉터리 설정하기

선택 사항이지만, 여러 base를 다룰 때는 서로 다른 버전 파일 집합을 각각의 디렉터리에 두고 싶은 경우가 많습니다. 일반적으로 애플리케이션이 여러 하위 모듈로 구성되어 있다면, 각 모듈에 해당 모듈과 관련된 마이그레이션이 들어 있는 버전 디렉터리를 둡니다. 우선 `alembic.ini`를 편집하여 여러 디렉터리를 참조하게 할 수 있습니다. 현재의 `versions` 디렉터리도 그중 하나로 지정합니다:

```python
# A separator for the location paths needs to be defined
path_separator = os  # Use os.pathsep.
# version location specification; this defaults
# to foo/versions.  When using multiple version
# directories, initial revisions must be specified with --version-path
version_locations = %(here)s/model/networking:%(here)s/alembic/versions
```

새 디렉터리 `%(here)s/model/networking`은 `alembic.ini` 파일이 있는 위치를 기준으로 합니다. 이 위치로 해석되는 `%(here)s` 기호를 사용하기 때문입니다. 이 디렉터리를 대상으로 첫 번째 새 리비전을 만들 때 `model/networking`이 아직 없으면 자동으로 생성됩니다. 여기에 리비전을 만들고 나면, 이 리비전 트리를 참조하는 이후의 리비전 파일을 생성할 때 이 경로가 자동으로 사용됩니다.

### 레이블이 있는 Base 리비전 만들기

새 브랜치에 자체 이름도 부여하고 싶으므로, base에 브랜치 레이블을 적용하려고 합니다. 파일을 편집하지 않고 `alembic revision` 명령으로 이를 하려면, 새 리비전 파일을 생성하는 데 사용하는 `script.py.mako` 파일에 알맞은 치환이 있어야 합니다. 원래의 마이그레이션 환경을 Alembic 버전 0.7.0 이상으로 생성했다면 이미 되어 있습니다. 하지만 더 오래된 환경에서 작업한다면 `script.py.mako`에 이 지시자를 추가해야 하며, 보통 `down_revision` 지시자 아래에 둡니다:

```python
# revision identifiers, used by Alembic.
revision = ${repr(up_revision)}
down_revision = ${repr(down_revision)}

# add this here in order to use revision with branch_label
branch_labels = ${repr(branch_labels)}
```

이것이 준비되면 새 리비전 파일을 만들어 networking과 관련된 데이터베이스 테이블을 다루는 브랜치를 시작할 수 있습니다. `--head` 버전으로 `base`를, `--branch-label`로 `networking`을 지정하고, 이 첫 번째 리비전 파일을 둘 디렉터리를 `--version-path`로 지정합니다:

```python
$ alembic revision -m "create networking branch" --head=base --branch-label=networking --version-path=model/networking
  Creating directory /path/to/foo/model/networking ... done
  Generating /path/to/foo/model/networking/3cac04ae8714_create_networking_branch.py ... done
```

위 명령을 실행했는데 새로운 `script.py.mako` 지시자가 없으면 다음 오류가 나옵니다:

```python
FAILED: Version 3cac04ae8714 specified branch_labels networking, however
the migration file foo/model/networking/3cac04ae8714_create_networking_branch.py
does not have them; have you upgraded your script.py.mako to include the 'branch_labels'
section?
```

위 오류를 받은 뒤 다시 시도하려면, 잘못 생성된 파일을 **삭제**하고 `revision`을 다시 실행하거나, *또는* `3cac04ae8714_create_networking_branch.py`를 직접 편집하여 원하는 `branch_labels`를 추가해야 합니다.

### 여러 Base로 실행하기

시스템에 새로운 영구적인(원하는 동안 유지되는) base가 생기면 항상 여러 head가 존재하게 됩니다:

```python
$ alembic heads
3cac04ae8714 (networking) (head)
27c6a30d7c24 (shoppingcart) (head)
ae1027a6acf (head)
```

`networking`에 새 리비전 파일을 추가하려면 `--head`로 `networking@head`를 지정합니다. 이제 선택한 head에 따라 알맞은 버전 디렉터리가 자동으로 선택됩니다:

```python
$ alembic revision -m "add ip number table" --head=networking@head
  Generating /path/to/foo/model/networking/109ec7d132bf_add_ip_number_table.py ... done
```

`networking@head`를 사용하여 head를 참조하는 것이 중요합니다. `networking`만 참조하면 구체적으로 `3cac04ae8714`만을 가리킵니다. 이것을 지정했는데 head가 아니라면, `alembic revision`은 head를 지정하려던 것이 아닌지 확인합니다:

```python
$ alembic revision -m "add DNS table" --head=networking
  FAILED: Revision 3cac04ae8714 is not a head revision; please
  specify --splice to create a new branch from this revision
```

앞에서 언급했듯이 이 base는 독립적이므로 `history -r networking@base:`를 사용하여 base부터의 이력을 볼 수 있습니다:

```python
$ alembic history -r networking@base:
109ec7d132bf -> 29f859a13ea (networking) (head), add DNS table
3cac04ae8714 -> 109ec7d132bf (networking), add ip number table
<base> -> 3cac04ae8714 (networking), create networking branch
```

현재는 `-r :networking@head`를 사용했을 때 얻는 출력과 같습니다. 하지만 나중에 추가 지시자를 사용하면 달라집니다.

이제 개별 브랜치 사이에서 자유롭게 업그레이드나 다운그레이드를 실행할 수 있습니다(다시 빈 데이터베이스라고 가정합니다):

```python
$ alembic upgrade networking@head
INFO  [alembic.migration] Running upgrade  -> 3cac04ae8714, create networking branch
INFO  [alembic.migration] Running upgrade 3cac04ae8714 -> 109ec7d132bf, add ip number table
INFO  [alembic.migration] Running upgrade 109ec7d132bf -> 29f859a13ea, add DNS table
```

또는 `heads`를 사용하여 전체에 대해 실행할 수 있습니다:

```python
$ alembic upgrade heads
INFO  [alembic.migration] Running upgrade  -> 1975ea83b712, create account table
INFO  [alembic.migration] Running upgrade 1975ea83b712 -> 27c6a30d7c24, add shopping cart table
INFO  [alembic.migration] Running upgrade 27c6a30d7c24 -> d747a8a8879, add a shopping cart column
INFO  [alembic.migration] Running upgrade 1975ea83b712 -> ae1027a6acf, add a column
INFO  [alembic.migration] Running upgrade ae1027a6acf -> 55af2cb1c267, add another account column
```

## 브랜치 의존성

여러 루트를 다루다 보면 이 서로 다른 리비전 흐름이 서로를 참조해야 하는 일이 생깁니다. 예를 들어 `account` 테이블을 참조해야 하는 `networking`의 새 리비전은, account 테이블을 다루는 마지막 리비전인 `55af2cb1c267, add another account column`을 의존성으로 설정하려 할 것입니다. 그래프 관점에서 이는 새 파일이 `55af2cb1c267, add another account column`과 `29f859a13ea, add DNS table`을 모두 “down” 리비전으로 갖는다는 것에 지나지 않으며, 마치 두 브랜치를 병합한 것처럼 보입니다. 하지만 이를 “병합된” 것으로 간주하고 싶지는 않습니다. `networking`의 한 버전이 다른 흐름을 참조하더라도 두 리비전 흐름은 *독립적으로 유지*되기를 원합니다. 이 사용 사례를 지원하기 위해 Alembic은 `depends_on`이라는 지시자를 제공합니다. 이를 사용하면 리비전 파일이 다른 리비전을 “의존성”으로 참조할 수 있습니다. 그래프 관점에서는 `down_revision`의 항목과 매우 비슷하지만 의미 관점에서는 다릅니다.

`depends_on`을 사용하려면 `alembic revision` 명령의 일부로 지정할 수 있습니다:

```python
$ alembic revision -m "add ip account table" --head=networking@head  --depends-on=55af2cb1c267
  Generating /path/to/foo/model/networking/2a95102259be_add_ip_account_table.py ... done
```

마이그레이션 파일 안에 이 새 지시자가 들어 있는 것을 볼 수 있습니다:

```python
# revision identifiers, used by Alembic.
revision = '2a95102259be'
down_revision = '29f859a13ea'
branch_labels = None
depends_on='55af2cb1c267'
```

`depends_on`은 실제 리비전 번호이거나 브랜치 이름일 수 있습니다. 명령줄에서 지정할 때는 부분 리비전 번호로도 해석됩니다. 의존하는 리비전은 몇 개든 참조할 수 있습니다. 예를 들어 다음 명령을 실행하면:

```python
$ alembic revision -m "add ip account table" \\
    --head=networking@head  \\
    --depends-on=55af2cb1c267 --depends-on=d747a --depends-on=fa445
  Generating /path/to/foo/model/networking/2a95102259be_add_ip_account_table.py ... done
```

파일 안에서 다음과 같은 내용을 볼 수 있습니다:

```python
# revision identifiers, used by Alembic.
revision = '2a95102259be'
down_revision = '29f859a13ea'
branch_labels = None
depends_on = ('55af2cb1c267', 'd747a8a8879', 'fa4456a9201')
```

물론 `--depends-on` 인수를 사용하는 대신, 파일을 생성한 뒤 파일 안에서 이 값을 직접 추가하거나 변경할 수도 있습니다.

`networking` 브랜치의 이력을 “heads” 관점에서, 즉 모든 자손 리비전을 기준으로 보면 이 지시자의 효과를 볼 수 있습니다:

```python
$ alembic history -r :networking@head
29f859a13ea (55af2cb1c267) -> 2a95102259be (networking) (head), add ip account table
109ec7d132bf -> 29f859a13ea (networking), add DNS table
3cac04ae8714 -> 109ec7d132bf (networking), add ip number table
<base> -> 3cac04ae8714 (networking), create networking branch
ae1027a6acf -> 55af2cb1c267 (effective head), add another account column
1975ea83b712 -> ae1027a6acf, Add a column
<base> -> 1975ea83b712 (branchpoint), create account table
```

“head”로의 “업그레이드” 관점에서 본 `networking` 브랜치의 전체 이력에는 `55af2cb1c267, add another account column`을 구성하는 트리가 먼저 포함됨을 알 수 있습니다. 흥미롭게도 이력을 반대 방향으로, 예를 들어 `networking@base`부터 표시하면 이것이 표시되지 않습니다:

```python
$ alembic history -r networking@base:
29f859a13ea (55af2cb1c267) -> 2a95102259be (networking) (head), add ip account table
109ec7d132bf -> 29f859a13ea (networking), add DNS table
3cac04ae8714 -> 109ec7d132bf (networking), add ip number table
<base> -> 3cac04ae8714 (networking), create networking branch
```

이런 차이가 나는 이유는 base부터 이력을 표시하면 업그레이드가 아니라 다운그레이드 작업을 실행할 때 일어날 일을 보여 주기 때문입니다. `networking@base`를 사용하여 `networking`의 모든 파일을 다운그레이드하면 의존성은 영향을 받지 않고 그대로 남습니다.

지금 `heads`를 보면 이상한 점도 보입니다:

```python
$ alembic heads
2a95102259be (networking) (head)
27c6a30d7c24 (shoppingcart) (head)
55af2cb1c267 (effective head)
```

“의존성”으로 사용한 head 파일 `55af2cb1c267`이 “effective” head로 표시됩니다. 앞의 이력 표시에서도 이를 볼 수 있습니다. 이것이 의미하는 바는, 지금 모든 버전을 맨 위까지 업그레이드하면 `55af2cb1c267` 리비전 번호가 실제로는 `alembic_version` 테이블에 존재하지 않는다는 것입니다. 이 리비전에 의존하는 `2a95102259be` 리비전 이후에 자체 브랜치가 없기 때문입니다:

```python
$ alembic upgrade heads
INFO  [alembic.migration] Running upgrade 29f859a13ea, 55af2cb1c267 -> 2a95102259be, add ip account table

$ alembic current
2a95102259be (head)
27c6a30d7c24 (head)
```

이 항목이 `alembic heads`에 여전히 표시되는 이유는, 이 리비전이 “진짜” head가 아니더라도 개발자가 의미상 head로 간주한다는 것을 Alembic이 알기 때문입니다. 그래서 `alembic current`에서 보이지 않더라도 덜 혼란스럽도록 특별한 상태임을 표시하여 보여 줍니다.

`55af2cb1c267` 위에 새 리비전을 추가하면 이 브랜치는 다시 데이터베이스에 자체 항목을 가질 수 있는 “진짜” 브랜치가 됩니다:

```python
$ alembic revision -m "more account changes" --head=55af2cb@head
  Generating /path/to/foo/versions/34e094ad6ef1_more_account_changes.py ... done

$ alembic upgrade heads
INFO  [alembic.migration] Running upgrade 55af2cb1c267 -> 34e094ad6ef1, more account changes

$ alembic current
2a95102259be (head)
27c6a30d7c24 (head)
34e094ad6ef1 (head)
```

참고로 이제 리비전 트리는 다음과 같습니다:

```python
$ alembic history
29f859a13ea (55af2cb1c267) -> 2a95102259be (networking) (head), add ip account table
109ec7d132bf -> 29f859a13ea (networking), add DNS table
3cac04ae8714 -> 109ec7d132bf (networking), add ip number table
<base> -> 3cac04ae8714 (networking), create networking branch
1975ea83b712 -> 27c6a30d7c24 (shoppingcart) (head), add shopping cart table
55af2cb1c267 -> 34e094ad6ef1 (head), more account changes
ae1027a6acf -> 55af2cb1c267, add another account column
1975ea83b712 -> ae1027a6acf, Add a column
<base> -> 1975ea83b712 (branchpoint), create account table

                    --- 27c6 --> d747 --> <head>
                   /   (shoppingcart)
<base> --> 1975 -->
                   \
                     --- ae10 --> 55af --> <head>
                                    ^
                                    +--------+ (dependency)
                                             |
                                             |
<base> --> 3782 -----> 109e ----> 29f8 ---> 2a95 --> <head>
         (networking)
```

여기서 말하고 싶은 요점이 있다면, 브랜치 생성, 병합, 레이블 지정을 너무 자유롭게 하면 상황이 아주 복잡해질 수 있다는 것입니다! 따라서 최상의 결과를 얻으려면 브랜치 시스템을 신중하고 사려 깊게 사용해야 합니다.
