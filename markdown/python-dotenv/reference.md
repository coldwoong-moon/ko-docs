<!-- 원문: https://saurabh-kumar.com/python-dotenv/reference/ | python-dotenv 1.2.4 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# dotenv

## `dotenv_values` {#dotenv.dotenv_values}

```python
dotenv_values(dotenv_path: Optional[StrPath]=None, stream: Optional[IO[str]]=None, verbose: bool=False, interpolate: bool=True, encoding: Optional[str]='utf-8') -> Dict[str, Optional[str]]
```

.env 파일을 구문 분석하고 그 내용을 딕셔너리로 반환합니다.

.env 파일에 값이 없는 키의 경우, 반환되는 딕셔너리는 `None` 값을 갖습니다.
예를 들어 `foo=bar`의 결과는 `{"foo": "bar"}`인 반면, `foo`만 있는 경우의 결과는
`{"foo": None}`입니다.


**매개변수:**

- `dotenv_path`: .env 파일의 절대 경로 또는 상대 경로.
- `stream`: .env 내용이 담긴 `StringIO` 객체로, `dotenv_path`가 `None`이면 사용됩니다.
- `verbose`: .env 파일이 없을 때 경고를 출력할지 여부.
- `interpolate`: POSIX 변수 확장을 사용하여 변수를 보간할지 여부.
- `encoding`: 파일을 읽는 데 사용할 인코딩.


`dotenv_path`와 `stream`이 모두 `None`이면, `find_dotenv()`를 사용하여 .env 파일을
찾습니다.

## `find_dotenv` {#dotenv.find_dotenv}

```python
find_dotenv(filename: str='.env', raise_error_if_not_found: bool=False, usecwd: bool=False) -> str
```

주어진 파일을 점점 더 상위의 폴더에서 검색합니다.

파일을 찾으면 파일의 경로를, 그렇지 않으면 빈 문자열을 반환합니다.

## `get_cli_string` {#dotenv.get_cli_string}

```python
get_cli_string(path: Optional[str]=None, action: Optional[str]=None, key: Optional[str]=None, value: Optional[str]=None, quote: Optional[str]=None)
```

셸 스크립트로 실행하기에 적합한 문자열을 반환합니다.

fabric 태스크에 전달된 인자를 `local`이나 `run` 명령에 전달할 수 있도록
변환하는 데 유용합니다.

## `get_key` {#dotenv.get_key}

```python
get_key(dotenv_path: StrPath, key_to_get: str, encoding: Optional[str]='utf-8') -> Optional[str]
```

주어진 .env에서 주어진 키의 값을 가져옵니다.

키를 찾을 수 없거나 키에 값이 없으면 `None`을 반환합니다.

## `load_dotenv` {#dotenv.load_dotenv}

```python
load_dotenv(dotenv_path: Optional[StrPath]=None, stream: Optional[IO[str]]=None, verbose: bool=False, override: bool=False, interpolate: bool=True, encoding: Optional[str]='utf-8') -> bool
```

.env 파일을 구문 분석한 다음 발견된 모든 변수를 환경 변수로 불러옵니다.


**매개변수:**

- `dotenv_path`: .env 파일의 절대 경로 또는 상대 경로.
- `stream`: .env 내용이 담긴 텍스트 스트림(예: `io.StringIO`)으로, `dotenv_path`가
  `None`이면 사용됩니다.
- `verbose`: .env 파일이 없을 때 경고를 출력할지 여부.
- `override`: 시스템 환경 변수를 `.env` 파일의 변수로 재정의할지
  여부.
- `interpolate`: POSIX 변수 확장을 사용하여 변수를 보간할지 여부.
- `encoding`: 파일을 읽는 데 사용할 인코딩.

**반환값:**

- `Bool`: 환경 변수가 하나라도 설정되면 True, 그렇지 않으면 False


`dotenv_path`와 `stream`이 모두 `None`이면, 기본 매개변수로 `find_dotenv()`를 사용하여 .env 파일을
찾습니다. `find_dotenv()`의 기본 매개변수를 변경해야 한다면, `find_dotenv()`를 명시적으로 호출하고
그 결과를 이 함수에 `dotenv_path`로 전달할 수 있습니다.

환경 변수 `PYTHON_DOTENV_DISABLED`가 참으로 평가되는 값으로 설정되어 있으면,
.env 불러오기가 비활성화됩니다.

## `load_ipython_extension` {#dotenv.load_ipython_extension}

```python
load_ipython_extension(ipython: Any) -> None
```



## `set_key` {#dotenv.set_key}

```python
set_key(dotenv_path: StrPath, key_to_set: str, value_to_set: str, quote_mode: str='always', export: bool=False, encoding: Optional[str]='utf-8', follow_symlinks: bool=False) -> Tuple[Optional[bool], str, str]
```

주어진 .env에 키/값을 추가하거나 업데이트합니다.

대상 .env 파일이 없으면 생성됩니다.

이 함수는 신뢰할 수 없을 가능성이 있는 경로의 파일을 실수로 수정하는 것을 피하기 위해 기본적으로
심볼릭 링크를 따라가지 않습니다. 이 보호가 필요하지 않고 심볼릭 링크를 따라가야 한다면
`follow_symlinks`를 사용하세요.

## `unset_key` {#dotenv.unset_key}

```python
unset_key(dotenv_path: StrPath, key_to_unset: str, quote_mode: str='always', encoding: Optional[str]='utf-8', follow_symlinks: bool=False) -> Tuple[Optional[bool], str]
```

주어진 `.env` 파일에서 주어진 키를 제거합니다.

주어진 .env 경로가 존재하지 않으면 실패합니다.
주어진 키가 .env에 존재하지 않으면 실패합니다.

이 함수는 신뢰할 수 없을 가능성이 있는 경로의 파일을 실수로 수정하는 것을 피하기 위해 기본적으로
심볼릭 링크를 따라가지 않습니다. 이 보호가 필요하지 않고 심볼릭 링크를 따라가야 한다면
`follow_symlinks`를 사용하세요.
