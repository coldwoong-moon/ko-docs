<!-- 원문: https://docs.github.com/en/actions/reference/workflows-and-actions/expressions | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 워크플로와 액션에서 표현식 평가하기

GitHub Actions의 표현식에 대한 정보를 찾아보세요.

## 리터럴

표현식의 일부로 `boolean`, `null`, `number` 또는 `string` 데이터 유형을 사용할 수 있습니다.

| 데이터 유형 | 리터럴 값 |
|-----------|---------------|
| `boolean` | `true` 또는 `false` |
| `null`    | `null` |
| `number`  | 지수 표기법을 포함한 10진 정수 및 부동 소수점 리터럴, `0xff` 같은 16진수 리터럴, `0o17` 같은 8진수 리터럴입니다. 16진수 및 8진수 접두사는 소문자여야 합니다. |
| `string`  | 문자열을 `${{`와 `}}`로 묶을 필요는 없습니다. 그러나 묶는 경우에는 문자열 주위에 작은따옴표(`'`)를 사용해야 합니다. 리터럴 작은따옴표를 사용하려면 작은따옴표를 하나 더 추가해(`''`) 리터럴 작은따옴표를 이스케이프하세요. 큰따옴표(`"`)로 묶으면 오류가 발생합니다. |

조건문에서 거짓으로 평가되는 값(`false`, `0`, `-0`, `""`, `''`, `null`)은 `false`로 강제 변환되고, 참으로 평가되는 값(`true` 및 거짓으로 평가되지 않는 기타 값)은 `true`로 강제 변환됩니다.

### 리터럴의 예

```yaml
env:
  myNull: ${{ null }}
  myBoolean: ${{ false }}
  myIntegerNumber: ${{ 711 }}
  myFloatNumber: ${{ -9.2 }}
  myHexNumber: ${{ 0xff }}
  myExponentialNumber: ${{ -2.99e-2 }}
  myString: Mona the Octocat
  myStringInBraces: ${{ 'It''s open source!' }}
```

## 연산자

| 연산자    | 설명 |
| ---         | ---         |
| `( )`       | 논리적 그룹화 |
| `[ ]`       | 인덱스 |
| `.`         | 프로퍼티 역참조 |
| `!`         | 부정 |
| `<`         | 작음 |
| `<=`        | 작거나 같음 |
| `>`         | 큼 |
| `>=`        | 크거나 같음 |
| `==`        | 같음 |
| `!=`        | 같지 않음 |
| `&&`        | 논리곱 |
| <code>\|\|</code> | 논리합 |

!!! note "Note"

    - GitHub는 문자열을 비교할 때 대소문자를 무시합니다.
    - `steps.<step_id>.outputs.<output_name>`은 문자열로 평가됩니다. GitHub가 이를 문자열로 취급하지 않고 표현식으로 평가하게 하려면 특정 구문을 사용해야 합니다. 자세한 내용은 [컨텍스트 레퍼런스](contexts.md#steps-context)를 참고하세요.
    - 숫자 비교의 경우 `fromJSON()` 함수를 사용해 문자열을 숫자로 변환할 수 있습니다. `fromJSON()` 함수에 대한 자세한 내용은 [fromJSON](#fromjson)을 참고하세요.

GitHub는 느슨한 동등 비교를 수행합니다.

- 유형이 일치하지 않으면 GitHub는 유형을 숫자로 강제 변환합니다. GitHub는 다음 변환을 사용해 데이터 유형을 숫자로 변환합니다.

    | 유형    | 결과 |
    | ---     | ---    |
    | Null    | `0` |
    | 불리언 | `true`는 `1`을 반환 <br /> `false`는 `0`을 반환 |
    | 문자열  | 유효한 모든 JSON 숫자 형식에서 구문 분석하고, 그 외에는 `NaN`입니다. <br /> 참고: 빈 문자열은 `0`을 반환합니다. |
    | 배열   | `NaN` |
    | 개체  | `NaN` |

- 관계 비교(`>`, `<`, `>=`, `<=`)의 피연산자 중 하나가 `NaN`이면 결과는 항상 `false`입니다. 자세한 내용은 [NaN Mozilla 문서](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/NaN)를 참고하세요.
- GitHub는 문자열을 비교할 때 대소문자를 무시합니다.
- 개체와 배열은 같은 인스턴스인 경우에만 같은 것으로 간주됩니다.

## 함수

GitHub는 표현식에서 사용할 수 있는 기본 제공 함수 집합을 제공합니다. 일부 함수는 비교를 수행하기 위해 값을 문자열로 변환합니다. GitHub는 다음 변환을 사용해 데이터 유형을 문자열로 변환합니다.

| 유형    | 결과 |
| ---     | ---    |
| Null    | `''` |
| 불리언 | `'true'` 또는 `'false'` |
| 숫자  | 10진 형식, 큰 숫자는 지수 형식 |
| 배열   | 배열은 문자열로 변환되지 않음 |
| 개체  | 개체는 문자열로 변환되지 않음 |

### contains

`contains( search, item )`

`search`에 `item`이 포함되어 있으면 `true`를 반환합니다. `search`가 배열이면 `item`이 배열의 요소인 경우 `true`를 반환합니다. `search`가 문자열이면 `item`이 `search`의 부분 문자열인 경우 `true`를 반환합니다. 이 함수는 대소문자를 구분하지 않습니다. 값을 문자열로 변환합니다.

#### 문자열을 사용하는 예

`contains('Hello world', 'llo')`는 `true`를 반환합니다.

#### 개체 필터를 사용하는 예

`contains(github.event.issue.labels.*.name, 'bug')`는 이벤트와 관련된 이슈에 "bug" 레이블이 있으면 `true`를 반환합니다.

자세한 내용은 [개체 필터](#object-filters)를 참고하세요.

#### 문자열 배열과 일치시키는 예

`github.event_name == "push" || github.event_name == "pull_request"`라고 쓰는 대신 `contains()`를 `fromJSON()`과 함께 사용해 문자열 배열에 `item`이 포함되어 있는지 확인할 수 있습니다.

예를 들어 `contains(fromJSON('["push", "pull_request"]'), github.event_name)`은 `github.event_name`이 "push" 또는 "pull_request"이면 `true`를 반환합니다.

### startsWith

`startsWith( searchString, searchValue )`

`searchString`이 `searchValue`로 시작하면 `true`를 반환합니다. 이 함수는 대소문자를 구분하지 않습니다. 값을 문자열로 변환합니다.

#### `startsWith`의 예

`startsWith('Hello world', 'He')`는 `true`를 반환합니다.

### endsWith

`endsWith( searchString, searchValue )`

`searchString`이 `searchValue`로 끝나면 `true`를 반환합니다. 이 함수는 대소문자를 구분하지 않습니다. 값을 문자열로 변환합니다.

#### `endsWith`의 예

`endsWith('Hello world', 'ld')`는 `true`를 반환합니다.

### format

`format( string, replaceValue0, replaceValue1, ..., replaceValueN)`

`string`의 값을 변수 `replaceValueN`으로 바꿉니다. `string`의 변수는 `{N}` 구문을 사용해 지정하며, 여기서 `N`은 정수입니다. `replaceValue`와 `string`을 하나 이상 지정해야 합니다. 사용할 수 있는 변수(`replaceValueN`)의 최대 개수는 없습니다. 중괄호는 이중 중괄호를 사용해 이스케이프합니다.

#### `format`의 예

```javascript
format('Hello {0} {1} {2}', 'Mona', 'the', 'Octocat')
```

'Hello Mona the Octocat'을 반환합니다.

#### 중괄호를 이스케이프하는 예

```javascript
format('{{Hello {0} {1} {2}!}}', 'Mona', 'the', 'Octocat')
```

'{Hello Mona the Octocat!}'를 반환합니다.

### join

`join( array, optionalSeparator )`

`array`의 값은 배열이나 문자열일 수 있습니다. `array`의 모든 값이 하나의 문자열로 연결됩니다. `optionalSeparator`를 제공하면 연결된 값 사이에 삽입됩니다. 그러지 않으면 기본 구분 기호 `,`가 사용됩니다. 값을 문자열로 변환합니다.

#### `join`의 예

`join(github.event.issue.labels.*.name, ', ')`는 'bug, help wanted'를 반환할 수 있습니다.

### toJSON

`toJSON(value)`

`value`를 보기 좋게 출력한 JSON 표현을 반환합니다. 이 함수를 사용해 컨텍스트에서 제공되는 정보를 디버그할 수 있습니다.

#### `toJSON`의 예

`toJSON(job)`은 `{ "status": "success" }`를 반환할 수 있습니다.

### fromJSON

`fromJSON(value)`

`value`에 대한 JSON 개체 또는 JSON 데이터 유형을 반환합니다. 이 함수를 사용해 JSON 개체를 평가된 표현식으로 제공하거나, 문자열, 불리언, null 값, 배열, 개체처럼 JSON이나 JavaScript로 표현할 수 있는 모든 데이터 유형을 변환할 수 있습니다.

#### JSON 개체를 반환하는 예

이 워크플로는 한 작업에서 JSON 매트릭스를 설정하고, 출력과 `fromJSON`을 사용해 다음 작업에 전달합니다.

```yaml
name: build
on: push
jobs:
  job1:
    runs-on: ubuntu-latest
    outputs:
      matrix: ${{ steps.set-matrix.outputs.matrix }}
    steps:
      - id: set-matrix
        run: echo "matrix={\"include\":[{\"project\":\"foo\",\"config\":\"Debug\"},{\"project\":\"bar\",\"config\":\"Release\"}]}" >> $GITHUB_OUTPUT
  job2:
    needs: job1
    runs-on: ubuntu-latest
    strategy:
      matrix: ${{ fromJSON(needs.job1.outputs.matrix) }}
    steps:
      - run: echo "Matrix - Project ${{ matrix.project }}, Config ${{ matrix.config }}"
```

#### JSON 데이터 유형을 반환하는 예

이 워크플로는 `fromJSON`을 사용해 환경 변수를 문자열에서 불리언이나 정수로 변환합니다.

```yaml
name: print
on: push
env:
  continue: true
  time: 3
jobs:
  job1:
    runs-on: ubuntu-latest
    steps:
      - continue-on-error: ${{ fromJSON(env.continue) }}
        timeout-minutes: ${{ fromJSON(env.time) }}
        run: echo ...
```

이 워크플로는 `fromJSON()` 함수를 사용해 환경 변수 `continue`를 문자열에서 불리언으로 변환하며, 이를 통해 continue-on-error 여부를 결정할 수 있습니다. 마찬가지로 `time` 환경 변수를 문자열에서 정수로 변환해 작업의 타임아웃을 분 단위로 설정합니다.

### hashFiles

`hashFiles(path)`

`path` 패턴과 일치하는 파일 집합에 대한 단일 해시를 반환합니다. 단일 `path` 패턴이나 쉼표로 구분된 여러 `path` 패턴을 제공할 수 있습니다. `path`는 `GITHUB_WORKSPACE` 디렉터리를 기준으로 하며 `GITHUB_WORKSPACE` 내부의 파일만 포함할 수 있습니다. 이 함수는 일치하는 각 파일에 대해 개별 SHA-256 해시를 계산한 다음, 해당 해시를 사용해 파일 집합에 대한 최종 SHA-256 해시를 계산합니다. `path` 패턴과 일치하는 파일이 없으면 빈 문자열을 반환합니다. SHA-256에 대한 자세한 내용은 [SHA-2](https://en.wikipedia.org/wiki/SHA-2)를 참고하세요.

패턴 일치 문자를 사용해 파일 이름을 일치시킬 수 있습니다. `hashFiles`의 패턴 일치는 글롭 패턴 일치를 따르며 Windows에서는 대소문자를 구분하지 않습니다. 지원되는 패턴 일치 문자에 대한 자세한 내용은 `@actions/glob` 문서의 [Patterns](https://www.npmjs.com/package/@actions/glob#patterns) 섹션을 참고하세요.

#### 단일 패턴을 사용하는 예

리포지토리의 모든 `package-lock.json` 파일과 일치합니다.

`hashFiles('**/package-lock.json')`

루트 수준의 `src` 디렉터리에 있는 모든 `.js` 파일과 일치하지만 `src`의 하위 디렉터리는 무시합니다.

`hashFiles('/src/*.js')`

`lib`의 하위 디렉터리를 포함해 루트 수준의 `lib` 디렉터리에 있는 모든 `.rb` 파일과 일치합니다.

`hashFiles('/lib/**/*.rb')`

#### 여러 패턴을 사용하는 예

리포지토리의 모든 `package-lock.json` 및 `Gemfile.lock` 파일에 대한 해시를 만듭니다.

`hashFiles('**/package-lock.json', '**/Gemfile.lock')`

`lib`의 하위 디렉터리를 포함해 루트 수준의 `lib` 디렉터리에 있는 모든 `.rb` 파일에 대한 해시를 만들지만, `foo` 하위 디렉터리에 있는 `.rb` 파일은 제외합니다.

`hashFiles('/lib/**/*.rb', '!/lib/foo/*.rb')`

### case

`case( pred1, val1, pred2, val2, ..., default )`

조건자를 순서대로 평가하고 처음으로 `true`로 평가되는 조건자에 해당하는 값을 반환합니다. 일치하는 조건자가 없으면 마지막 인수를 기본값으로 반환합니다.

#### 단일 조건자를 사용하는 예

```yaml
env:
  MY_ENV_VAR: ${{ case(github.ref == 'refs/heads/main', 'production', 'development') }}
```

참조가 `refs/heads/main`이면 `MY_ENV_VAR`를 `production`으로 설정하고, 그렇지 않으면 `development`로 설정합니다.

#### 여러 조건자를 사용하는 예

```yaml
env:
  MY_ENV_VAR: |-
    ${{ case(
      github.ref == 'refs/heads/main', 'production',
      github.ref == 'refs/heads/staging', 'staging',
      startsWith(github.ref, 'refs/heads/feature/'), 'development',
      'unknown'
    ) }}
```

브랜치에 따라 `MY_ENV_VAR`를 설정합니다. `main`이면 `production`, `staging`이면 `staging`, `feature/`로 시작하는 브랜치이면 `development`, 그 외 모든 브랜치이면 `unknown`으로 설정합니다.

## 상태 검사 함수

`if` 조건문에서 다음 상태 검사 함수를 표현식으로 사용할 수 있습니다. 이러한 함수 중 하나를 포함하지 않으면 기본 상태 검사인 `success()`가 적용됩니다. `if` 조건문에 대한 자세한 내용은 [GitHub Actions 워크플로 구문](workflow-syntax.md#jobsjob_idif)과 [메타데이터 구문 레퍼런스](metadata-syntax.md#runsstepsif)를 참고하세요.

`if` 조건문 외부에서는 `job.status`를 사용해 작업 상태에 액세스할 수 있습니다. 자세한 내용은 [컨텍스트 레퍼런스](contexts.md#job-context)를 참고하세요.

### success

이전 단계가 모두 성공하면 `true`를 반환합니다.

#### `success`의 예

```yaml
steps:
  ...
  - name: The job has succeeded
    if: ${{ success() }}
```

### always

취소된 경우에도 단계가 항상 실행되게 하고 `true`를 반환합니다. `always` 표현식은 단계 수준에서 사용하거나 작업이 취소된 경우에도 실행될 것으로 예상하는 작업에 사용하는 것이 가장 좋습니다. 예를 들어 `always`를 사용하면 작업이 취소된 경우에도 로그를 보낼 수 있습니다.

!!! warning "Warning"

    심각한 실패가 발생할 수 있는 작업(예: 소스 가져오기)에는 `always`를 사용하지 마세요. 그러지 않으면 워크플로가 타임아웃될 때까지 중단될 수 있습니다. 성공 또는 실패와 관계없이 작업이나 단계를 실행하려면 권장되는 대안인 `if: ${{ !cancelled() }}`를 사용하세요.

#### `always`의 예

```yaml
if: ${{ always() }}
```

### cancelled

워크플로가 취소되었으면 `true`를 반환합니다.

#### `cancelled`의 예

```yaml
if: ${{ cancelled() }}
```

### failure

작업의 이전 단계 중 하나라도 실패하면 `true`를 반환합니다. 종속 작업의 체인이 있는 경우 `failure()`는 상위 작업 중 하나라도 실패하면 `true`를 반환합니다.

#### `failure`의 예

```yaml
steps:
  ...
  - name: The job has failed
    if: ${{ failure() }}
```

#### 조건이 있는 failure

실패 후 단계를 실행하기 위한 추가 조건을 포함할 수 있지만, 상태 검사 함수가 포함되지 않은 `if` 조건에 자동으로 적용되는 기본 상태 검사 `success()`를 재정의하려면 여전히 `failure()`를 포함해야 합니다.

##### 조건이 있는 `failure`의 예

```yaml
steps:
  ...
  - name: Failing step
    id: demo
    run: exit 1
  - name: The demo step has failed
    if: ${{ failure() && steps.demo.conclusion == 'failure' }}
```

## 개체 필터

`*` 구문을 사용해 필터를 적용하고 컬렉션에서 일치하는 항목을 선택할 수 있습니다.

예를 들어 `fruits`라는 개체 배열이 있다고 가정합니다.

```json
[
  { "name": "apple", "quantity": 1 },
  { "name": "orange", "quantity": 2 },
  { "name": "pear", "quantity": 1 }
]
```

필터 `fruits.*.name`은 배열 `[ "apple", "orange", "pear" ]`를 반환합니다.

개체에도 `*` 구문을 사용할 수 있습니다. 예를 들어 `vegetables`라는 개체가 있다고 가정합니다.

```json

{
  "scallions":
  {
    "colors": ["green", "white", "red"],
    "ediblePortions": ["roots", "stalks"]
  },
  "beets":
  {
    "colors": ["purple", "red", "gold", "white", "pink"],
    "ediblePortions": ["roots", "stems", "leaves"]
  },
  "artichokes":
  {
    "colors": ["green", "purple", "red", "black"],
    "ediblePortions": ["hearts", "stems", "leaves"]
  }
}
```

필터 `vegetables.*.ediblePortions`는 다음과 같이 평가될 수 있습니다.

```json

[
  ["roots", "stalks"],
  ["hearts", "stems", "leaves"],
  ["roots", "stems", "leaves"]
]
```

개체는 순서를 유지하지 않으므로 출력의 순서를 보장할 수 없습니다.
