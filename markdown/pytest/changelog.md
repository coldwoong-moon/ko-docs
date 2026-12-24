<!-- 원문: https://docs.pytest.org/en/stable/changelog.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 변경 이력

버전은 [시맨틱 버저닝](https://semver.org/)을 따릅니다(`<major>.<minor>.<patch>`).

하위 호환되지 않는(호환성을 깨는) 변경은 릴리스의 **사용 중단** 절에서 사전에 공지한 뒤 메이저 버전에서만 도입됩니다.

## v9.2에 포함될 예정(있는 경우)

## 릴리스된 버전

## pytest 9.2.0 (2026-10-27)

### 제거 및 하위 호환되지 않는 변경 사항

- [#14716](https://github.com/pytest-dev/pytest/issues/14716): 이제 [`-c`](reference/reference.md#cmdoption-c)는 존재하지 않거나, 디렉터리이거나, pytest에 로더가 없는 형식의 경로에 대해 사용법 오류를 발생시킵니다. 이전에는 그러한 경로가 무시되거나 처리되지 않은 `FileNotFoundError`로 보고되었습니다.
- [#8593](https://github.com/pytest-dev/pytest/issues/8593): [`Metafunc.parametrize()`](reference/reference.md#pytest.Metafunc.parametrize "pytest.Metafunc.parametrize")의, 따라서 [@pytest.mark.parametrize](reference/reference.md#pytest-mark-parametrize-ref)의 `indirect`, `ids`, `scope` 인수가 이제 키워드 전용입니다.

  이들을 위치 인수로 전달하는 것은 혼란스러운 오류의 흔한 원인이었습니다. 예를 들어 `parametrize("arg1", "arg2", [(1, 2)])`는 argvalues를 `indirect`에 들어가게 하여 `indirect fixture '(1, 2)' doesn't exist`로 실패했습니다. 이제 그러한 실수는 이해하기 쉬운 `TypeError`로 실패합니다. 타입 어노테이션은 항상 이 인수들을 키워드 전용으로 선언해 왔습니다.
- [#993](https://github.com/pytest-dev/pytest/issues/993): 시작 시의 플러그인 임포트 실패가 이제 우연한 종료 코드 `1`과 함께 원시 트레이스백으로 빠져나가는 대신 분류되어 보고됩니다:

  - (`-p`, `pytest_plugins`, `PYTEST_PLUGINS`를 통해) 찾을 수 없는 플러그인은 임포트에 실패한 `conftest.py`와 마찬가지로 [`pytest.ExitCode`](reference/reference.md#pytest.ExitCode "pytest.ExitCode") `USAGE_ERROR`(`4`)로 종료합니다.
  - 찾았지만 임포트 중 예외를 발생시키는 플러그인은(깨진 `pytest11` 엔트리 포인트나 누락된 플러그인 의존성 포함) 트레이스백을 보존한 채 [`pytest.ExitCode`](reference/reference.md#pytest.ExitCode "pytest.ExitCode") `INTERNAL_ERROR`(`3`)로 종료합니다.

  [`pytest.main()`](reference/reference.md#pytest.main "pytest.main")은 이제 `ImportError`를 발생시키는 대신 이 코드들을 반환합니다. 또한 플러그인이 인수 없는 예외를 발생시켰을 때 pytest 내부에서 발생하던 `IndexError`를 수정했습니다.

### 사용 중단(다음 메이저 릴리스에서 제거)

- [#14742](https://github.com/pytest-dev/pytest/issues/14742): 비공개 이름 `_pytest.python.CallSpec2`가 `CallSpec`으로 바뀌었습니다. 이전 `CallSpec2` 별칭은 당분간 계속 사용할 수 있으며 pytest 10 또는 11에서 제거됩니다.
- [#14755](https://github.com/pytest-dev/pytest/issues/14755): *yield_fixture* 데코레이터를 pytest 10 또는 11에서 제거하도록 예정했습니다.
- [#14774](https://github.com/pytest-dev/pytest/issues/14774): pytest 9.1에서 인스턴스 메서드로 정의된 클래스 범위 픽스처를 사용 중단한 것과 마찬가지로, 인스턴스 메서드로 정의된 *모든* 상위 범위 픽스처(`module`, `package`, `session`)가 이제 사용 중단되었습니다.

  이들은 원래의 사용 중단이 클래스 범위 픽스처에 대해서만 해결한 것과 같은 문제를 겪습니다. [#10819](https://github.com/pytest-dev/pytest/issues/10819)와 [#14011](https://github.com/pytest-dev/pytest/issues/14011)을 참고하세요.
- [#14808](https://github.com/pytest-dev/pytest/issues/14808): `string` 타입의 ini 옵션에 문자열이 아닌 값을 전달하면 이제 `pytest.PytestRemovedIn10Warning`을 냅니다. 이는 `pyproject.toml`의 `[tool.pytest.ini_options]`에 영향을 줍니다. pytest 10에서는 해당 TOML 구성 경로의 동작과 일치하도록 `TypeError`를 발생시킵니다.
- [#7323](https://github.com/pytest-dev/pytest/issues/7323): `TerminalReporter.write_line()`에 `bytes`를 전달하는 것은 이제 사용 중단되었습니다. 대신 `str`을 전달하세요.

### 새 기능

- [#14743](https://github.com/pytest-dev/pytest/issues/14743): `Full diff:`가 이제 diff 출력의 `+` 및 `-` 기호를 설명하는 범례를 포함합니다.
- [#2781](https://github.com/pytest-dev/pytest/issues/2781): [`strict_markers`](reference/reference.md#confval-strict_markers)가 활성화되면 [`-m`](reference/reference.md#cmdoption-m) 표현식에 사용된 마커 이름을 이제 등록된 마커와 대조해 유효성을 검사합니다.
- [#6881](https://github.com/pytest-dev/pytest/issues/6881): 자동 생성되는 테스트 ID에서 긴 `str`/`bytes` 매개변수 값을 처리하는 방식을 제어하는 [`parametrize_long_str_id_strategy`](reference/reference.md#confval-parametrize_long_str_id_strategy) 구성 옵션을 추가했습니다. `ids=[...]` 또는 `pytest.param(..., id=...)`로 설정한 명시적 ID는 영향을 받지 않습니다. 사용할 수 있는 전략: `short`(기본값, 100자를 넘는 값은 `argname+index`로 폴백), `sha256`(SHA-256 16진수 다이제스트), `legacy`(전체 값 유지), `disallow`(명시적 ID를 요구하는 오류).

### 기존 기능의 개선

- [#10745](https://github.com/pytest-dev/pytest/issues/10745): 재귀의 시작점을 찾을 수 없는 `RecursionError`는 이제 처음과 마지막 10개의 스택 프레임만 표시하며, 이는 시작점 찾기가 완전히 실패했을 때 pytest가 이미 하던 동작과 일치합니다. 이전에는 전체 트레이스백(흔히 거의 동일한 프레임 천 개가량)을 렌더링하여 느리고 읽기도 어려웠습니다. 모든 프레임을 보려면 `--full-trace`를 전달하세요.
- [#10745](https://github.com/pytest-dev/pytest/issues/10745): 모듈 문의 줄 번호를 이제 트레이스백 항목마다가 아니라 트레이스백마다 한 번 계산하여, 큰 테스트 모듈에서 발생한 실패의 렌더링이 눈에 띄게 빨라집니다.
- [#11418](https://github.com/pytest-dev/pytest/issues/11418): `__pycache__`에 캐시된 재작성 모듈이 이제 수정 시각 대신 소스의 해시로 무효화되며, [**PEP 552**](https://peps.python.org/pep-0552/)의 checked-hash pyc 형식을 사용합니다.

  타임스탬프는 소스 파일의 수정 시각이 새로 바뀌는 모든 곳에서 캐시를 쓸모없게 만들며, CI가 가장 대표적입니다. 체크아웃은 모든 파일에 새 mtime을 부여하므로 복원된 캐시가 전부 버려지고 모든 테스트 모듈이 다시 재작성됩니다. 소스를 해시하는 비용은 파일당 약 15마이크로초이며 캐시가 이를 견디게 합니다.

  기존의 타임스탬프 기반 캐시는 무시되고 한 번 다시 작성됩니다.
- [#12624](https://github.com/pytest-dev/pytest/issues/12624): [`pytest_plugins`](reference/reference.md#globalvar-pytest_plugins) 변수와 [`PYTEST_PLUGINS`](reference/reference.md#envvar-PYTEST_PLUGINS) 환경 변수가 이제 임포트 가능한 모듈 이름 외에 설치된 플러그인의 엔트리 포인트 이름(예: `xdist`)도 받으며, 이는 [`-p`](reference/reference.md#cmdoption-p) 명령줄 옵션의 동작과 일치합니다.

  이 변경의 일부로, 이러한 방식을 통해 엔트리 포인트 이름으로 지정한 플러그인도 이제 터미널 헤더의 `plugins:` 줄에 나열됩니다([#12615](https://github.com/pytest-dev/pytest/issues/12615)).

  [#12616](https://github.com/pytest-dev/pytest/pull/12616)에 있는 Marcel Telka의 원래 구현을 바탕으로 합니다.
- [#12697](https://github.com/pytest-dev/pytest/issues/12697): [`-p`](reference/reference.md#cmdoption-p), [`PYTEST_PLUGINS`](reference/reference.md#envvar-PYTEST_PLUGINS), 엔트리 포인트 자동 로딩을 통해 플러그인을 임포트하는 동안 발생한 경고를 이제 다른 경고와 마찬가지로 캡처하고 필터링하고 보고합니다.
- [#12860](https://github.com/pytest-dev/pytest/issues/12860): `dict.items()` 및 `dict.keys()` 비교(`>=`, `<=`, `>`, `<`, `==`)의 단언 diff가 이제 집합 비교와 같은 방식으로 어떤 항목이 빠져 있는지 표시합니다.
- [#13354](https://github.com/pytest-dev/pytest/issues/13354): [`Node.get_closest_marker`](reference/reference.md#pytest.nodes.Node.get_closest_marker "_pytest.nodes.Node.get_closest_marker")가 이제 `default`로 [`MarkDecorator`](reference/reference.md#pytest.MarkDecorator "pytest.MarkDecorator")도 받으며(예: `item.get_closest_marker("foo", pytest.mark.foo(1))`), 감싸인 [`Mark`](reference/reference.md#pytest.Mark "pytest.Mark")를 반환합니다.

  이전에는 `default`를 만드는 유일한 방법이 비공개이며 경고를 내는 [`Mark`](reference/reference.md#pytest.Mark "pytest.Mark")를 직접 인스턴스화하는 것이었습니다.
- [#13369](https://github.com/pytest-dev/pytest/issues/13369): 플러그인이 pytest의 표준 터미널 요약을 변경하거나 제거할 때 [`pytest.RunResult.assert_outcomes()`](reference/reference.md#pytest.RunResult.assert_outcomes "pytest.RunResult.assert_outcomes")가 내는 오류를 개선하고, 출력을 변경하는 플러그인을 격리하는 방법을 문서화했습니다.
- [#13431](https://github.com/pytest-dev/pytest/issues/13431): [`pytest.param()`](reference/reference.md#pytest.param "pytest.param")의 반환값 타입으로 [`pytest.ParameterSet`](reference/reference.md#pytest.ParameterSet "pytest.ParameterSet")을 공개했습니다. 타입 어노테이션과 `isinstance` 검사에 사용할 수 있습니다.
- [#13564](https://github.com/pytest-dev/pytest/issues/13564): `@pytest.fixture` 위의 `@classmethod`와 `@pytest.fixture` 위의 `@staticmethod`를 포함해, 올바른 발견을 방해하는 데코레이터로 픽스처를 감싸면 경고를 냅니다. 테스트 클래스에서는 `@pytest.fixture`를 이러한 데코레이터 위에 두세요.
- [#14164](https://github.com/pytest-dev/pytest/issues/14164): [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx")의 반환값 타입으로 [`pytest.Approx`](reference/reference.md#pytest.Approx "pytest.Approx")를 공개했습니다. 타입 어노테이션과 `isinstance` 검사에 사용할 수 있습니다.
- [#14463](https://github.com/pytest-dev/pytest/issues/14463): 매핑에 대한 단언 diff가 이제 비교되는 매핑 자신이 키를 맞추는 방식대로 키를 맞춥니다.

  키 비교는 단순한 키 집합이 아니라 매핑의 키 뷰를 거치므로, 대소문자를 구분하지 않는 헤더 매핑처럼 키 동등성에 대한 자체 개념이 있는 매핑이 더는 공통 키를 어느 한쪽에 없는 것으로 보고하지 않습니다.
- [#14523](https://github.com/pytest-dev/pytest/issues/14523): 큰 단언 비교 diff를 이제 지연 생성하고 잘라내기 한도로 제한하므로, 거대한 diff를 단지 잘라내기 위해 전체 서식화하지 않습니다. 그 결과 잘라내기 바닥글은 더 이상 숨겨진 줄의 정확한 수를 보고하지 않습니다.
- [#14687](https://github.com/pytest-dev/pytest/issues/14687): 기본 fd 수준 출력 캡처(`--capture=fd`)가 이제 출력을 내지 않는 테스트에 대해 캡처 버퍼 읽기를 건너뛰어, 큰 테스트 스위트에서 테스트별 오버헤드를 줄입니다.
- [#14724](https://github.com/pytest-dev/pytest/issues/14724): `--no-summary`가 이제 pytest 자체의 요약에만 직접 적용됩니다.

  이 플래그는 더 이상 `pytest_terminal_summary` 훅을 건너뛰지 않으므로, 서드파티 플러그인(예: coverage)은 여전히 자신의 터미널 요약을 쓸 수 있습니다.
- [#14751](https://github.com/pytest-dev/pytest/issues/14751): [`parser.addini`](reference/reference.md#pytest.Parser.addini "pytest.Parser.addini")가 이제 `type` 인수로 기존 문자열 태그 외에 타입 표현식도 받습니다: 일반 Python 타입 `str`, `bool`, `int`, `float`, 문자열의 `Literal`, 그리고 이들의 유니언(예: `int | str` 또는 `int | Literal["auto"]`).
- [#14754](https://github.com/pytest-dev/pytest/issues/14754): `pytest.approx()`가 이제 `datetime.timedelta` 값에 대한 무한 상대 허용 오차를 `OverflowError`를 발생시키는 대신 명확한 `ValueError`로 거부합니다.
- [#14791](https://github.com/pytest-dev/pytest/issues/14791): [`junit_family`](reference/reference.md#confval-junit_family), [`junit_logging`](reference/reference.md#confval-junit_logging), [`junit_duration_report`](reference/reference.md#confval-junit_duration_report), [`console_output_style`](reference/reference.md#confval-console_output_style), [`empty_parameter_set_mark`](reference/reference.md#confval-empty_parameter_set_mark), [`assertion_text_diff_style`](reference/reference.md#confval-assertion_text_diff_style), [`tmp_path_retention_policy`](reference/reference.md#confval-tmp_path_retention_policy) 구성 옵션이 이제 허용하는 값의 집합과 함께 등록됩니다. 잘못된 값은 조용히 무시되거나 나중에 크래시를 일으키는 대신 이제 깔끔한 사용법 오류로 실패하며, `pytest --help`가 허용되는 값을 나열합니다.

  [`config.getini`](reference/reference.md#pytest.Config.getini "pytest.Config.getini")는 이제 구성 파일에서 읽은 값이 등록된 타입과 일치하지 않을 때 `TypeError`나 `ValueError` 대신 [`pytest.UsageError`](reference/reference.md#pytest.UsageError "pytest.UsageError")를 발생시키므로, 잘못된 값은 항상 내부 오류 트레이스백 대신 짧은 사용법 오류 메시지로 보고됩니다. 등록된 적 없는 옵션 이름을 요청하면 여전히 `ValueError`가 발생합니다.
- [#15006](https://github.com/pytest-dev/pytest/issues/15006): [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx")가 이제 [`Decimal`](../python/library/decimal.md#decimal.Decimal "(python에서)") 비교에서 정확히 표현할 수 없는 [`float`](../python/builtins/functions.md#float "(python에서)")로 `rel` 또는 `abs` 허용 오차가 주어지면 [`pytest.PytestApproxDecimalToleranceWarning`](reference/reference.md#pytest.PytestApproxDecimalToleranceWarning "pytest.PytestApproxDecimalToleranceWarning")을 냅니다. 그러한 허용 오차는 float의 정확한 이진 값으로 넓어지기 때문입니다.
- [#14675](https://github.com/pytest-dev/pytest/issues/14675), [#14953](https://github.com/pytest-dev/pytest/issues/14953), [#15153](https://github.com/pytest-dev/pytest/issues/15153), [#15132](https://github.com/pytest-dev/pytest/issues/15132): [`truncation_limit_lines`](reference/reference.md#confval-truncation_limit_lines), [`truncation_limit_chars`](reference/reference.md#confval-truncation_limit_chars), [`max_warnings`](reference/reference.md#confval-max_warnings), [`verbosity_assertions`](reference/reference.md#confval-verbosity_assertions), [`verbosity_test_cases`](reference/reference.md#confval-verbosity_test_cases), [`verbosity_subtests`](reference/reference.md#confval-verbosity_subtests), [`tmp_path_retention_count`](reference/reference.md#confval-tmp_path_retention_count), [`log_level`](reference/reference.md#confval-log_level), [`log_cli_level`](reference/reference.md#confval-log_cli_level), [`log_file_level`](reference/reference.md#confval-log_file_level), [`log_auto_indent`](reference/reference.md#confval-log_auto_indent), [`faulthandler_timeout`](reference/reference.md#confval-faulthandler_timeout) 구성 옵션이 이제 TOML 구성 파일에서 네이티브 정수(그리고 [`log_auto_indent`](reference/reference.md#confval-log_auto_indent)의 경우 불리언) 값을 받으며, 하위 호환성을 위해 문자열도 계속 받습니다. [`log_file_mode`](reference/reference.md#confval-log_file_mode)는 이제 잘못된 값을 사용법 오류로 보고합니다.
- [#15254](https://github.com/pytest-dev/pytest/issues/15254): [`tmp_path`](reference/reference.md#std-fixture-tmp_path)와 [`TempPathFactory.mktemp`](reference/reference.md#pytest.TempPathFactory.mktemp "pytest.TempPathFactory.mktemp")가 더 이상 호출할 때마다 기본 임시 디렉터리 전체를 나열하지 않습니다. 이 때문에 임시 디렉터리가 많은 세션이 이차적으로 느려졌습니다. 이제 번호는 접두사별 카운터에서 부여되며 이미 존재하는 이름은 건너뜁니다.
- [#4569](https://github.com/pytest-dev/pytest/issues/4569): [`Node.add_marker`](reference/reference.md#pytest.nodes.Node.add_marker "_pytest.nodes.Node.add_marker")가 이제 `node.keywords`에 [`Mark`](reference/reference.md#pytest.Mark "pytest.Mark")를 저장하며, 이는 수집 중에 적용된 마크가 저장하는 것과 일치합니다. 이전에는 [`MarkDecorator`](reference/reference.md#pytest.MarkDecorator "pytest.MarkDecorator")를 저장했습니다.
- [#9436](https://github.com/pytest-dev/pytest/issues/9436): `xfail(run=False)`로 표시된 테스트의 트레이스백 서식화를 피합니다.

### 버그 수정

- [#10128](https://github.com/pytest-dev/pytest/issues/10128): 구성된 경고 필터가 이제 `pytest_configure` 훅이 내는 경고에도 적용됩니다.
- [#10210](https://github.com/pytest-dev/pytest/issues/10210): [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx")가 이제 부모와 같은 타입의 컨테이너뿐만 아니라 모든 중첩 컨테이너에 대해 `TypeError`를 발생시킵니다. 이전에는 `approx([{"k": 1}])`과 `approx({"k": [1]})`이 허용된 뒤 모든 값과 같지 않다고 비교되어 허용 오차가 조용히 무시된 반면, `approx([[1]])`은 중첩이 지원되지 않는다고 올바르게 보고했습니다.
- [#10644](https://github.com/pytest-dev/pytest/issues/10644): `monkeypatch.setattr()`이 인스턴스가 클래스에서 상속한 어트리뷰트를 패치할 때 더 이상 인스턴스 `__dict__`에 새 항목을 남기지 않습니다.

  이전에는 `undo()`가 상속된 값을 인스턴스에 할당하여 클래스 어트리뷰트를 가렸고, 동적으로 해석되는 디스크립터의 결과가 영구적으로 고정되었습니다.
- [#1139](https://github.com/pytest-dev/pytest/issues/1139): 현재 작업 디렉터리가 아닌 디렉터리를 기준으로 한 상대 파일 이름으로 컴파일된 코드(예: 프로젝트 루트의 하위 디렉터리에서 pytest를 실행할 때의 컴파일된 Cython 모듈)의 트레이스백이 소스 줄 대신 `???`를 표시하던 문제를 수정했습니다. 이제 소스 조회는 표준 [`traceback`](../python/library/traceback.md#module-traceback "(python에서)") 모듈처럼 그러한 파일 이름에 대해 `sys.path` 검색으로 폴백합니다.
- [#11502](https://github.com/pytest-dev/pytest/issues/11502): `--config-file=/dev/null`처럼 일반 파일이 아닌 구성 파일에서 더 이상 `rootdir`을 도출하지 않습니다.
- [#11783](https://github.com/pytest-dev/pytest/issues/11783): 편집 가능 모드([**PEP 660**](https://peps.python.org/pep-0660/))로 설치된 플러그인이 다시 단언 재작성 대상으로 표시됩니다.

  그러한 설치는 배포 메타데이터에 패키지의 Python 파일을 기록하지 않으므로, pytest가 재작성할 것을 찾지 못해 플러그인 내부의 단언문이 내성 정보를 잃었습니다. 이제 그런 경우 플러그인의 엔트리 포인트를 사용해 패키지 위치를 찾습니다.
- [#11933](https://github.com/pytest-dev/pytest/issues/11933): [`pytest.warns()`](reference/reference.md#pytest.warns "pytest.warns")가 더 이상 일치하지 않은 경고를 `module="warnings"`로 다시 내보내지 않습니다. 이 때문에 `module` 기반 경고 필터가 엉뚱한 경고에 적용되었습니다. `warnings.WarningMessage`는 경고가 발생한 모듈을 기록하지 않으므로, 다시 내보내는 경고는 이제 경고의 파일 이름에서 모듈을 도출하는 표준 [`warnings.warn_explicit()`](../python/library/warnings.md#warnings.warn_explicit "(python에서)") 기본값을 사용합니다.
- [#12175](https://github.com/pytest-dev/pytest/issues/12175): [`ExceptionInfo.exconly(tryshort=True)`](reference/reference.md#pytest.ExceptionInfo.exconly "pytest.ExceptionInfo.exconly")가 이제 [`pytest.raises()`](reference/reference.md#pytest.raises "pytest.raises")가 만든 [`ExceptionInfo`](reference/reference.md#pytest.ExceptionInfo "pytest.ExceptionInfo") 객체에 대해 실패한 `assert` 문의 `AssertionError:` 접두사를 제거하며, [`unittest.TestCase.subTest()`](../python/library/unittest.md#unittest.TestCase.subTest "(python에서)") 내부의 실패가 일반 테스트와 같은 짧은 크래시 줄을 보고합니다.
- [#12223](https://github.com/pytest-dev/pytest/issues/12223): [`--junitxml`](reference/reference.md#cmdoption-junit-xml) 보고서에서 `<failure>` 및 `<error>` 요소의 `message` 어트리뷰트가 이제 500자 이내에서 온전한 줄 단위로 단축됩니다. 무언가가 생략되면 전체 보고서를 여전히 담고 있는 요소 텍스트를 가리키는 안내로 끝납니다. 이전에는 매우 상세한 단언 출력(예: `-vv` 사용 시)이 수만 자 길이의 어트리뷰트를 만들어 일부 XML 파서가 실패했습니다.
- [#12307](https://github.com/pytest-dev/pytest/issues/12307): `-vv`를 사용할 때 실패한 단언문의 “메시지” 부분(`assert condition, msg`에서처럼)에서 긴 컬렉션(리스트, 딕셔너리, 집합 등)이 잘리던 문제를 수정했습니다. 이제 메시지는 컬렉션 요소를 `...`로 생략하는 대신 나머지 단언 출력과 같은 무제한 repr을 사용합니다.
- [#12824](https://github.com/pytest-dev/pytest/issues/12824): 사용자 정의 명령줄 옵션의 암묵적 대상(destination)이 기존 옵션과 충돌하면 이제 명확한 오류로 실패하여, [`-k`](reference/reference.md#cmdoption-k) 같은 내장 옵션이 조용히 재정의되는 것을 막습니다.
- [#13292](https://github.com/pytest-dev/pytest/issues/13292): 테스트 파일이 크기 변화 없이 같은 초 안에 두 번 수정될 때 오래된 재작성 모듈이 사용되던 문제를 수정했습니다. pyc 헤더는 초 단위 타임스탬프만 기록할 수 있었습니다. 이제 캐시는 소스의 해시를 키로 사용합니다.
- [#14036](https://github.com/pytest-dev/pytest/issues/14036): `__tracebackhide__`가 이제 `ExceptionGroup` 트레이스백에서 그룹 자체와 하위 예외 모두에 대해 존중됩니다.
- [#14189](https://github.com/pytest-dev/pytest/issues/14189): [`caplog.filtering`](reference/reference.md#pytest.LogCaptureFixture.filtering "pytest.LogCaptureFixture.filtering")을 중첩해 사용할 때 필터가 이미 있었다면 더 이상 일찍 제거하지 않습니다.
- [#14412](https://github.com/pytest-dev/pytest/issues/14412): `console_output_style = "times"`일 때 서브테스트와 부모 테스트의 시간 정보가 잘못되던 문제를 수정했습니다.
- [#14445](https://github.com/pytest-dev/pytest/issues/14445): 단언 재작성이 더 이상 바다코끼리 연산자(`:=`) 표현식을 두 번 이상 평가하지 않습니다. 표현식에 부작용이 있으면 테스트가 계산한 적 없는 결과가 보고되었습니다.

  나중의 바다코끼리 연산보다 먼저 평가된 피연산자는 이제 실제로 본 값으로 보고되므로, `assert value != identity(value := value.lower())`는 Python의 왼쪽에서 오른쪽 순서를 유지합니다.
- [#14552](https://github.com/pytest-dev/pytest/issues/14552): 테스트 모듈이나 디렉터리를 옮긴 뒤 `co_filename` 값이 오래된 채로 남던 문제를 수정했습니다. 소스 해시가 여전히 일치하면 단언 재작성 캐시를 재사용하고, 메모리 내 코드 객체는 현재 경로를 가리키게 합니다.
- [#14586](https://github.com/pytest-dev/pytest/issues/14586): [`log_auto_indent`](reference/reference.md#confval-log_auto_indent)에 전달된 음수 값이 이제 문서화된 동작대로 올바르게 들여쓰기 없음으로 폴백합니다.
- [#14619](https://github.com/pytest-dev/pytest/issues/14619): 매개변수 집합에 시퀀스가 아닌 값이 전달될 때 `pytest.mark.parametrize`에서 발생하던 크래시를 수정했습니다. 이제 수집 중에 명확한 오류 메시지를 제공합니다.
- [#14635](https://github.com/pytest-dev/pytest/issues/14635): 공통 부모 디렉터리를 공유하는 여러 테스트 경로를 명령줄에 지정할 때 픽스처 해석이 실패하던 문제를 수정했습니다. 지정한 경로의 순서에 따라 `conftest.py`에 정의된 매개변수화 픽스처가 조용히 누락될 수 있었습니다.
- [#14637](https://github.com/pytest-dev/pytest/issues/14637): 비교하는 문자열의 시작 부분이 다르더라도 pytest가 이제 단언 텍스트 diff에서 동일한 뒷부분 문자를 올바르게 건너뜁니다.
- [#14638](https://github.com/pytest-dev/pytest/issues/14638): `pytest.toml` 및 `.pytest.toml` 파일에 `[pytest]` 테이블이 없으면 최상위 옵션을 조용히 무시하는 대신 이제 오류를 발생시킵니다.
- [#14683](https://github.com/pytest-dev/pytest/issues/14683): rootdir에 있는 conftest.py가 rootdir *바깥*에서 수집된 테스트와 doctest에 더 이상 보이지 않던 pytest 9.1의 회귀를 수정했습니다(예를 들어 rootdir의 부모 디렉터리를 수집 인수로 전달하거나 `--rootdir`을 하위 디렉터리로 설정하는 경우).

  그 결과 그러한 conftest에 정의된 픽스처([`doctest_namespace`](reference/reference.md#std-fixture-doctest_namespace) 주입 포함)를 사용할 수 없어 doctest에서 `NameError` 같은 오류가 발생했습니다.
- [#14700](https://github.com/pytest-dev/pytest/issues/14700): 픽스처로 데코레이트된 함수의 doctest를 건너뛸 때 Python 3.12에서 발생하던 내부 오류를 수정했습니다.
- [#14705](https://github.com/pytest-dev/pytest/issues/14705): [`-c`](reference/reference.md#cmdoption-c)로 전달된 TOML 구성 파일이 이제 pytest 자체 구성 파일이 사용하는 `[pytest]` 테이블에서도 구성을 읽습니다. 이전에 그러한 파일이 사용할 수 있던 유일한 테이블인 `[tool.pytest]`와 `[tool.pytest.ini_options]`도 계속 동작합니다. 한 파일에서 두 방식을 모두 사용하면 오류입니다.
- [#14828](https://github.com/pytest-dev/pytest/issues/14828): 다른 예외로부터 발생한 예외 그룹이 이제 트레이스백 출력에서 원인 체인을 한 번만 출력합니다.
- [#14864](https://github.com/pytest-dev/pytest/issues/14864): 파일 ID를 지원하지 않는 파일 시스템(예를 들어 `sshfs-win`/WinFsp 마운트처럼 모든 파일의 `st_ino`가 `0`인 경우)의 Windows에서 주어진 경로 대신 전체 스위트를 수집하던 문제를 수정했습니다.
- [#14884](https://github.com/pytest-dev/pytest/issues/14884): `Cache.get()`, `Cache.set()`, `Cache.mkdir()`이 이제 캐시 디렉터리 바깥으로 해석되는 키를 거부하며, `--cache-show`는 그 바깥의 glob 일치 항목을 무시합니다.
- [#14909](https://github.com/pytest-dev/pytest/issues/14909): [`MonkeyPatch.delattr`](reference/reference.md#pytest.MonkeyPatch.delattr "pytest.MonkeyPatch.delattr"), [`MonkeyPatch.setitem`](reference/reference.md#pytest.MonkeyPatch.setitem "pytest.MonkeyPatch.setitem"), [`MonkeyPatch.delitem`](reference/reference.md#pytest.MonkeyPatch.delitem "pytest.MonkeyPatch.delitem")이 기반 변경이 실패했을 때 오래된 실행 취소 항목을 기록하여 해체 중에 엉뚱한 오류를 일으킬 수 있던 문제를 수정했습니다. 이제 실행 취소 항목은 변경이 성공한 뒤에만 기록되며, 이는 [`MonkeyPatch.setattr`](reference/reference.md#pytest.MonkeyPatch.setattr "pytest.MonkeyPatch.setattr")의 동작과 일치합니다.
- [#14912](https://github.com/pytest-dev/pytest/issues/14912): `_pytest.deprecated`에 정의된 [`PytestWarning`](reference/reference.md#pytest.PytestWarning "pytest.PytestWarning") 인스턴스를 더 이상 `warnings.warn` 호출 간에 재사용하지 않으므로, 오류로 발생한 경고(예: `-W error` 사용 시)가 이전 발생의 오래된 트레이스백 프레임을 누적하지 않습니다.
- [#14942](https://github.com/pytest-dev/pytest/issues/14942): 같은 이름의 픽스처가 많이 정의되어 있을 때 수집이 매우 느려지던(이차적) 9.1.0의 회귀를 수정했습니다. 특히 픽스처를 정의하는 기본 클래스를 상속하는 별도의 클래스들에 많은 테스트가 정의되어 있을 때 발생할 수 있습니다(픽스처가 클래스마다 반복됨).
- [#15005](https://github.com/pytest-dev/pytest/issues/15005): [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx")가 더 이상 [`float`](../python/builtins/functions.md#float "(python에서)") 범위를 벗어난 유한한 [`Decimal`](../python/library/decimal.md#decimal.Decimal "(python에서)") 값(예: `Decimal("1e400")`)을 무한대로 취급하지 않습니다. 이 때문에 허용 오차 이내의 비교가 실패했습니다.
- [#15006](https://github.com/pytest-dev/pytest/issues/15006): [`Decimal`](../python/library/decimal.md#decimal.Decimal "(python에서)") 값에 대해 [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx")가 표시하는 허용 오차를 복원했습니다. 9.0부터 기본 허용 오차는 `???`로 표시되고, 실제로 비교한 절대 허용 오차 대신 원시 `rel` 비율이 보고되었습니다.
- [#15006](https://github.com/pytest-dev/pytest/issues/15006): [`Decimal`](../python/library/decimal.md#decimal.Decimal "(python에서)") 컬렉션에 대한 [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx") 비교의 실패 메시지가 [`decimal.FloatOperation`](../python/library/decimal.md#decimal.FloatOperation "(python에서)") 트랩이 설정되어 있을 때 더 이상 `Max absolute difference: -inf`를 보고하거나 매핑에서 크래시하지 않습니다.
- [#15006](https://github.com/pytest-dev/pytest/issues/15006): [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx")가 [`Decimal`](../python/library/decimal.md#decimal.Decimal "(python에서)") 배열처럼 `object` dtype인 `numpy.ndarray` 인스턴스를 비교할 때 더 이상 `AttributeError`를 발생시키지 않습니다.
- [#15032](https://github.com/pytest-dev/pytest/issues/15032): 명령줄 옵션과 구성 옵션의 도움말 텍스트가 이제 들여쓰기와 빈 줄을 유지합니다. 이전에는 줄바꿈 처리 전에 각 줄의 공백을 제거하여, 줄바꿈된 목록 항목을 새 항목과 구별할 수 없었고 빈 줄이 사라졌습니다. 구성 옵션 도움말은 줄바꿈을 완전히 잃었습니다.
- [#15043](https://github.com/pytest-dev/pytest/issues/15043): 캐시 쓰기가 이제 캐시 파일을 쓰거나 닫는 데 실패하면 파일을 여는 오류와 일관되게 [`pytest.PytestCacheWarning`](reference/reference.md#pytest.PytestCacheWarning "pytest.PytestCacheWarning")을 냅니다.
- [#15052](https://github.com/pytest-dev/pytest/issues/15052): [`--fixtures`](reference/reference.md#cmdoption-fixtures)와 [`--fixtures-per-test`](reference/reference.md#cmdoption-fixtures-per-test) 출력에서 줄 번호가 하나 어긋날 수 있던 문제를 수정했습니다.
- [#15145](https://github.com/pytest-dev/pytest/issues/15145): [`console_output_style`](reference/reference.md#confval-console_output_style)이 `times`로 설정되면 단위 경계 바로 아래의 소요 시간을 이제 다음 단위로 표시합니다(예: `1000.0us` 대신 `1.000ms`).
- [#15172](https://github.com/pytest-dev/pytest/issues/15172): 단언 diff가 이제 [`dict`](../python/builtins/stdtypes.md#dict "(python에서)")를 표시하는 방식과 비슷하게 내장 [`frozendict`](../python/builtins/stdtypes.md#frozendict "(python에서)")(Python 3.15 이상)를 여러 줄에 걸쳐 보기 좋게 출력합니다.
- [#4569](https://github.com/pytest-dev/pytest/issues/4569): [`-k`](reference/reference.md#cmdoption-k)가 더 이상 pytest 자체의 `pytestmark` 어트리뷰트나 [`functools.wraps()`](../python/library/functools.md#functools.wraps "(python에서)")와 [`functools.lru_cache()`](../python/library/functools.md#functools.lru_cache "(python에서)")가 남기는 내부 기록처럼, 키워드로 의도되지 않았지만 테스트 함수의 `__dict__`에 들어가게 되는 어트리뷰트와 일치하지 않습니다.
- [#6750](https://github.com/pytest-dev/pytest/issues/6750): 바운드 메서드를 [`pytest.Function`](reference/reference.md#pytest.Function "pytest.Function")에 전달하는 사용자 정의 수집기의 픽스처 인수 발견을 수정했습니다.
- [#6997](https://github.com/pytest-dev/pytest/issues/6997): 해체 단계의 XFAIL 보고가 이제 짧은 테스트 요약에 단계를 포함합니다.
- [#7940](https://github.com/pytest-dev/pytest/issues/7940): 하위 디렉터리의 실행 권한이 제거되었을 때 임시 디렉터리 정리가 실패하던 문제를 수정했습니다.
- [#8321](https://github.com/pytest-dev/pytest/issues/8321): 체인(`__cause__`/`__context__`)의 어떤 예외에 자체 트레이스백이 없고 그 예외가 다시 다른 예외와 연결되어 있을 때, 트레이스백 출력에서 예외 체인이 중복되던 문제를 수정했습니다.
- [#8914](https://github.com/pytest-dev/pytest/issues/8914): 함수보다 높은 범위로 매개변수화된 테스트가 이제 매개변수 *인덱스*가 아니라 매개변수 *값*을 기준으로 재정렬됩니다. 따라서 별도의 [@pytest.mark.parametrize](reference/reference.md#pytest-mark-parametrize-ref) 호출로 매개변수화되었더라도 같은 매개변수 값을 사용하는 항목이 함께 묶여 하나의 픽스처 설정을 공유합니다. 이전에는 비용이 큰 상위 범위 픽스처가 같은 매개변수 값에 대해 반복적으로 설정되고 해체될 수 있었습니다.

  해시할 수 없는 매개변수 값(예: 딕셔너리)은 이전의 인덱스 기반 묶기 동작을 유지합니다.

  그 결과 매개변수화된 테스트의 실행 순서가 바뀔 수 있습니다(픽스처 설정/해체 횟수는 줄어들 수만 있고 늘어나지 않습니다).
- [#9924](https://github.com/pytest-dev/pytest/issues/9924): 실패, 건너뛰기, 예상된 실패 이후 doctest 옵션 플래그가 docstring 간에 새어 나가던 문제를 수정했습니다.

### 문서 개선

- [#10721](https://github.com/pytest-dev/pytest/issues/10721): [플러그인 작성하기](how-to/writing_plugins.md#writing-plugins)에서 `setup.py` 사용을 `pyproject.toml`로 대체했습니다.
- [#12658](https://github.com/pytest-dev/pytest/issues/12658): 참조 문서에서 픽스처 설정 및 종료자 훅을 테스트 실행 훅 절로 옮겼습니다.
- [#12857](https://github.com/pytest-dev/pytest/issues/12857): [`--confcutdir`](reference/reference.md#cmdoption-confcutdir)이 최초 `conftest.py` 발견에 미치는 영향을 문서화했습니다.
- [#14157](https://github.com/pytest-dev/pytest/issues/14157): `plugins.rst`의 불안정한(flaky) 테스트 플러그인 목록에 `pytest-flakefighters` 플러그인을 추가했습니다. `plugins.rst`의 불안정한 테스트 논문 목록에 [Test FLARE](https://test-flare.github.io/) 프로젝트에 게시된 불안정한 테스트 논문을 추가했습니다.
- [#15127](https://github.com/pytest-dev/pytest/issues/15127): 픽스처 함수에 제너레이터 타입으로 어노테이션을 달고 픽스처 소비자에 yield되는 값의 타입으로 어노테이션을 다는 것을 포함해, yield 픽스처의 타이핑에 관한 안내를 추가했습니다.
- [#15242](https://github.com/pytest-dev/pytest/issues/15242): [설치 안내](getting-started.md#installation)와 [가상 환경에 패키지 설치하기](explanation/goodpractices.md#install-package-with-pip)가 이제 venv와 pip, uv, virtualenv로 가상 환경에 pytest를 설치하는 방법을 보여 주고 `externally-managed-environment` 오류를 설명합니다.
- [#4569](https://github.com/pytest-dev/pytest/issues/4569): `pytest --help`, [`-k`](reference/reference.md#cmdoption-k) 참조 항목, [실행할 테스트 지정하기](how-to/usage.md#select-tests)가 더 이상 [`-k`](reference/reference.md#cmdoption-k)를 테스트 이름에만 대조하는 Python 표현식으로 설명하지 않습니다. [-k expr로 키워드에 따라 테스트 선택하기](example/markers.md#keyword-expressions)는 이제 마커 이름도 대조된다는 것을 보여 줍니다. 마커를 조회하던 예제는 `item.keywords` 대신 [`Node.get_closest_marker`](reference/reference.md#pytest.nodes.Node.get_closest_marker "_pytest.nodes.Node.get_closest_marker")를 사용합니다.
- [#9614](https://github.com/pytest-dev/pytest/issues/9614): [`pytest_collection`](reference/reference.md#std-hook-pytest_collection) 문서에서 `session.items`와 `session.testscollected`가 선택 해제된 테스트를 제외한다는 점을 명확히 했습니다.

### 패키징 업데이트 및 다운스트림을 위한 참고 사항

- [#11680](https://github.com/pytest-dev/pytest/issues/11680): 임의 커밋의 소스 아카이브(태그용뿐만 아니라 GitHub가 `/archive/` 아래에서 제공하는 tarball)를 이제 올바른 버전의 sdist나 휠로 빌드할 수 있습니다. `export-subst`를 통해 `git archive`가 확장하는 `.git_archival.txt` 파일이, 그렇지 않으면 `setuptools-scm`이 `git`에 물어봐야 했을 describe 출력을 담습니다.

  아카이브 파일은 의도적으로 `ref-names`를 생략합니다. 이를 기록하면 아카이브된 커밋을 가리키는 브랜치가 나중에 옮겨질 때마다 아카이브의 내용이, 따라서 체크섬이 바뀌게 되며, 다른 프로젝트에서 태그 릴리스의 동등한 tarball이 불안정해진 것도 이 때문입니다. describe 출력만은 커밋과 그 커밋에서 도달할 수 있는 태그에만 의존합니다.

  아카이브 파일은 sdist에 포함되지 않습니다. sdist는 메타데이터에 버전을 담고 있으며, 템플릿은 오직 `git archive`만 확장합니다.

  git 체크아웃에서 pytest를 빌드하려면 이제 `setuptools-scm >= 10.1`이 필요합니다.
- [#9236](https://github.com/pytest-dev/pytest/issues/9236): 이제 `pluggy>=1.6`이 필요합니다.

  이전 pluggy 버전은 구식 `hookwrapper`가 자신의 해체에서 예외를 발생시키면 나머지 훅 래퍼 해체의 실행을 중단했습니다. 로깅 플러그인의 래퍼가 일시 중단된 채 남았고, 나중에 종료될 때 이후 테스트의 [`caplog`](reference/reference.md#std-fixture-caplog)가 기록에 사용하던 핸들러를 분리해 버려 그 테스트는 아무 레코드도 보지 못했습니다.

### 기여자를 위한 변경 사항

- [#14813](https://github.com/pytest-dev/pytest/issues/14813): 단언 재작성에 대한 체계적인 커버리지 행렬을 추가했습니다.
- [#14921](https://github.com/pytest-dev/pytest/issues/14921): 일반 소스, 이 체크아웃, 릴리스된 pytest 버전 간에 코드 조각의 단언 재작성 형태를 diff하는 `scripts/diff-assert-rewrite.py`를 추가했습니다.
- [#15190](https://github.com/pytest-dev/pytest/issues/15190): 문서화되지 않은 `DistFacade` 호환성 클래스에 대한 참조를 무시하여 Pluggy 1.7에서의 문서 빌드를 수정했습니다.

### 기타 내부 변경 사항

- [#13888](https://github.com/pytest-dev/pytest/issues/13888): [`FixtureRequest.node`](reference/reference.md#pytest.FixtureRequest.node "pytest.FixtureRequest.node")에 이제 `Any`를 반환한다고 명시적으로 어노테이션이 달려 있어, 엄격한 pyright가 더 이상 이를 `Unknown`으로 보고하지 않습니다. 반환 타입은 의도적으로 넓게 유지됩니다. [#13888](https://github.com/pytest-dev/pytest/issues/13888)을 참고하세요.
- [#14758](https://github.com/pytest-dev/pytest/issues/14758): 내부 노드 ID(수집된 항목을 식별하는 `::` 구분 문자열, 예: `path/to/test_file.py::TestClass::test_method[param]`)가 이제 일반 문자열로 반복해서 다시 파싱되는 대신 내부적으로 하나의 구조화된 `NodeId` 데이터클래스로 표현됩니다. 노드와 보고서의 공개 `nodeid: str` 어트리뷰트는 변경되지 않았으며 플러그인에 대해 완전한 하위 호환성을 유지합니다.

## pytest 9.1.1 (2026-06-19)

### 버그 수정

- [#14220](https://github.com/pytest-dev/pytest/issues/14220): 잘못된 “It matches `FooError()` which was paired with `BarError`” 메시지를 표시할 수 있던 [`pytest.RaisesGroup`](reference/reference.md#pytest.RaisesGroup "pytest.RaisesGroup")의 로직 버그를 수정했습니다.
- [#14591](https://github.com/pytest-dev/pytest/issues/14591): 매개변수화된 픽스처를 간접 `@pytest.mark.parametrize`로 재정의하면 “duplicate parametrization of ‘<fixture name>‘“으로 실패하던 pytest 9.1.0의 회귀를 수정했습니다.
- [#14606](https://github.com/pytest-dev/pytest/issues/14606): [@pytest.mark.parametrize](reference/reference.md#pytest-mark-parametrize-ref)의 `argvalues` 매개변수에서 mypy가 내던 `list-item` 타이핑 오류를 수정했습니다.
- [#14608](https://github.com/pytest-dev/pytest/issues/14608): 인수 없이 호출할 때 `<invocation dir>/test*`에 있는 `conftest.py` 파일이 더 이상 최초 conftest로 로드되지 않던 pytest 9.1.0의 회귀를 수정했습니다. 이로 인해 이 파일들의 일부 훅([`pytest_addoption`](reference/reference.md#std-hook-pytest_addoption) 등)이 실행되지 않을 수 있었습니다.

## pytest 9.1.0 (2026-06-13)

### 제거 및 하위 호환되지 않는 변경 사항

- [#14533](https://github.com/pytest-dev/pytest/issues/14533): [`--doctest-modules`](reference/reference.md#cmdoption-doctest-modules)를 사용할 때, (플러그인이나 conftest가 아니라) Python 테스트 모듈 안에 인라인으로 정의된 `module`, `package`, `session` 범위의 autouse 픽스처가 이제 두 번 실행될 수 있습니다.

  이것이 바람직하지 않다면 가능한 경우 픽스처 정의를 `conftest.py` 파일로 옮기세요.

  관심 있는 분을 위한 기술적 설명: `--doctest-modules`를 사용하면 pytest는 (구성에 따라) Python 모듈을 한 번은 [`pytest.Module`](reference/reference.md#pytest.Module "pytest.Module")로, 한 번은 `DoctestModule`로 두 번 수집할 수 있습니다. pytest의 픽스처 구현이 개선되어, 예를 들어 `DoctestModule`이 픽스처를 수집하면 이제 그 픽스처는 해당 수집기에만 보이고 `Module`에는 보이지 않습니다. 즉 둘 다 픽스처를 독립적으로 등록해야 합니다.

### 사용 중단(다음 메이저 릴리스에서 제거)

- [#10819](https://github.com/pytest-dev/pytest/issues/10819): 인스턴스 메서드로 정의된(`@classmethod` 없이) 클래스 범위 픽스처에 대한 사용 중단 경고를 추가했습니다. 그러한 픽스처는 테스트 메서드가 사용하는 것과 다른 인스턴스에 어트리뷰트를 설정하여 예상치 못한 동작을 일으킵니다. 대신 `@classmethod` 데코레이터를 사용하세요. [@yastcher](https://github.com/sponsors/yastcher)님 작성.

  [#10819](https://github.com/pytest-dev/pytest/issues/10819)와 [#14011](https://github.com/pytest-dev/pytest/issues/14011)을 참고하세요.
- [#12882](https://github.com/pytest-dev/pytest/issues/12882): 해체 중에 아직 요청되지 않은 픽스처를 요청하기 위해 [`request.getfixturevalue()`](reference/reference.md#pytest.FixtureRequest.getfixturevalue "pytest.FixtureRequest.getfixturevalue")를 호출하는 것은 이제 사용 중단되었으며 pytest 10에서 오류가 됩니다.

  자세한 내용은 [픽스처 정리 중의 request.getfixturevalue()](deprecations.md#dynamic-fixture-request-during-teardown)을 참고하세요.
- [#13409](https://github.com/pytest-dev/pytest/issues/13409): [@pytest.mark.parametrize](reference/reference.md#pytest-mark-parametrize-ref)와 [`metafunc.parametrize`](reference/reference.md#pytest.Metafunc.parametrize "pytest.Metafunc.parametrize")의 `argvalues` 매개변수에 [`Collection`](../python/library/collections.abc.md#collections.abc.Collection "(python에서)")이 아닌 이터러블(제너레이터, 이터레이터, 사용자 정의 이터러블 객체 등)을 사용하는 것은 이제 사용 중단되었습니다.

  이러한 이터러블은 첫 번째 반복 이후 소진되어, [`pytest.main()`](reference/reference.md#pytest.main "pytest.main")을 여러 번 실행하거나, 클래스 수준 parametrize 데코레이터를 사용하거나, 테스트를 여러 번 수집하는 등의 경우에 테스트가 예기치 않게 건너뛰어집니다.

  자세한 내용과 제안은 [@pytest.mark.parametrize의 Collection이 아닌 이터러블](deprecations.md#parametrize-iterators)를 참고하세요.
- [#13946](https://github.com/pytest-dev/pytest/issues/13946): 비공개 `config.inicfg` 어트리뷰트가 이제 사용 중단되었습니다. 대신 [`config.getini()`](reference/reference.md#pytest.Config.getini "pytest.Config.getini")를 사용해 구성 값에 접근하세요.

  자세한 내용은 [config.inicfg](deprecations.md#config-inicfg)를 참고하세요.
- [#14004](https://github.com/pytest-dev/pytest/issues/14004): [`FixtureDef`](reference/reference.md#pytest.FixtureDef "pytest.FixtureDef")에 `baseid`를 전달하거나 픽스처 등록 API에 `nodeid` 문자열을 전달하는 것은 이제 사용 중단되었습니다. 이들은 일부 플러그인이 사용하는 pytest 내부 API입니다.

  픽스처 범위 지정에는 대신 `node` 매개변수를 사용하세요. 이를 통해 문자열 접두사 일치 대신 더 견고한 노드 기반 일치가 가능합니다. `nodeid=None`을 사용했다면 대신 `node=session`을 전달하세요.

  이는 pytest 10에서 제거됩니다.
- [#14335](https://github.com/pytest-dev/pytest/issues/14335): pytest 7.2부터 사용 중단된, 마커를 사용한 훅 구성 방법이 이제 pytest 10에서 제거될 예정입니다. 자세한 내용은 [마커를 사용한 훅 명세/구현 설정](deprecations.md#hook-markers)를 참고하세요.
- [#14434](https://github.com/pytest-dev/pytest/issues/14434): [`--pastebin`](reference/reference.md#cmdoption-pastebin) 옵션이 이제 사용 중단되었습니다. 같은 기능을 이제 외부 플러그인 [pytest-pastebin](https://pypi.org/project/pytest-pastebin)에서 사용할 수 있습니다. 자세한 내용은 [--pastebin 옵션](deprecations.md#pastebin-deprecated)를 참고하세요.
- [#14513](https://github.com/pytest-dev/pytest/issues/14513): 비공개 `FixtureDef.has_location` 어트리뷰트가 이제 사용 중단되었으며 pytest 10에서 제거됩니다. 자세한 내용은 [FixtureDef.has_location](deprecations.md#fixturedef-has-location-deprecated)를 참고하세요.
- [#1764](https://github.com/pytest-dev/pytest/issues/1764): `pytest.console_main()`이 이제 사용 중단되었으며 pytest 10에서 제거됩니다. 이는 프로그래밍 방식의 사용을 의도한 적이 없습니다. 대신 [`pytest.main()`](reference/reference.md#pytest.main "pytest.main")을 사용하세요.

### 새 기능

- [#12376](https://github.com/pytest-dev/pytest/issues/12376): 명령형 인터페이스로 픽스처를 등록하는 [`pytest.register_fixture()`](reference/reference.md#pytest.register_fixture "pytest.register_fixture")를 추가했습니다.

  플러그인에서 사용하도록 만든 고급 함수입니다.

  일반적으로 픽스처는 [`@pytest.fixture`](reference/reference.md#pytest.fixture "pytest.fixture") 데코레이터를 사용해 선언적으로 등록해야 합니다. pytest는 수집 단계에서 이러한 픽스처 정의를 찾아 자동으로 등록합니다. 일부 플러그인 사용 사례에서는 선언적 인터페이스가 번거롭거나 사용할 수 없을 수 있으며, 그런 경우 이 명령형 인터페이스를 사용할 수 있습니다.
- [#14023](https://github.com/pytest-dev/pytest/issues/14023): 긴 CLI 옵션 `--report-chars`를 추가했습니다.
- [#14371](https://github.com/pytest-dev/pytest/issues/14371): 경고 수가 주어진 임계값을 초과하면 테스트 실행을 실패시키는 [`--max-warnings`](reference/reference.md#cmdoption-max-warnings) 명령줄 옵션과 [`max_warnings`](reference/reference.md#confval-max_warnings) 구성 옵션을 추가했습니다. [@miketheman](https://github.com/sponsors/miketheman)님 작성.
- [#6757](https://github.com/pytest-dev/pytest/issues/6757): 문자열 동등성 실패를 `ndiff` 출력 대신 별도의 `Left:`와 `Right:` 블록으로 렌더링할 수 있게 하는 [`assertion_text_diff_style`](reference/reference.md#confval-assertion_text_diff_style) 구성 옵션을 추가했습니다.
- [#8395](https://github.com/pytest-dev/pytest/issues/8395): [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx")로 [`datetime`](../python/library/datetime.md#datetime.datetime "(python에서)")과 [`timedelta`](../python/library/datetime.md#datetime.timedelta "(python에서)")를 비교하는 기능을 지원합니다. [`timedelta`](../python/library/datetime.md#datetime.timedelta "(python에서)")인 명시적 `abs` 또는 `rel` 허용 오차가 필요하며, datetime 비교에는 상대 허용 오차가 지원되지 않습니다. [@hamza-mobeen](https://github.com/sponsors/hamza-mobeen)님 작성.

### 기존 기능의 개선

- [#11225](https://github.com/pytest-dev/pytest/issues/11225): 경고가 발생했지만 `match` 패턴이 일치하지 않았을 때 [`pytest.warns()`](reference/reference.md#pytest.warns "pytest.warns")가 이제 “DID NOT WARN” 대신 “Regex pattern did not match”를 표시합니다.
- [#11295](https://github.com/pytest-dev/pytest/issues/11295): `@pytest.mark.parametrize` 등이 생성하는 내부 구현 픽스처를 제외하여 `--fixtures-per-test` 출력을 개선했습니다.
- [#13241](https://github.com/pytest-dev/pytest/issues/13241): [`pytest.raises()`](reference/reference.md#pytest.raises "pytest.raises"), [`pytest.warns()`](reference/reference.md#pytest.warns "pytest.warns"), [`pytest.deprecated_call()`](reference/reference.md#pytest.deprecated_call "pytest.deprecated_call")이 이제 (오래되고 권장되지 않는) 콜러블 오버로드의 타입 힌트에 `Any` 대신 `ParamSpec`을 사용합니다. 이를 통해 타입 검사기가 잘못된 함수 매개변수를 전달할 때 오류를 낼 수 있습니다. 또한 이제 `func`를 키워드 인수로 전달할 수 있습니다. 이전에는 타입 힌트에서 가능하다고 표시되었지만 받아들이지 않았습니다.
- [#13862](https://github.com/pytest-dev/pytest/issues/13862): 예외 타입의 `repr` 대신 이름을 사용하여 “DID NOT RAISE” 오류 메시지의 가독성을 개선했습니다.
- [#14026](https://github.com/pytest-dev/pytest/issues/14026): [`pytest.raises()`](reference/reference.md#pytest.raises "pytest.raises")의 match 매개변수에 컴파일된 정규식 패턴을 사용하는 경우의 테스트 커버리지를 추가했습니다.
- [#14137](https://github.com/pytest-dev/pytest/issues/14137): 함수 시그니처에 사용할 수 있도록 `pytest.ScopeName`이 이제 공개되었습니다.
- [#14342](https://github.com/pytest-dev/pytest/issues/14342): `deprecated` 데코레이터를 사용해 타입 검사기에 `yield_fixture`를 사용 중단으로 표시했습니다. 이는 이미 pytest 6.2에서 [처음 사용 중단되었습니다](deprecations.md#yield-fixture-deprecated).
- [#14373](https://github.com/pytest-dev/pytest/issues/14373): [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx")에 타입 어노테이션을 추가했습니다.
- [#14430](https://github.com/pytest-dev/pytest/issues/14430): `--setup-show`를 사용할 때 테스트 이름(과 사용된 픽스처가 있으면 그 픽스처) 뒤에 이제 공백을 출력하여 테스트 결과와 구분합니다.
- [#14441](https://github.com/pytest-dev/pytest/issues/14441): 참조 카운팅 덕분에 한 번의 패스로 충분한 CPython에서 `unraisableexception` 플러그인의 기본 `gc.collect()` 패스 수를 5에서 1로 줄였습니다. PyPy는 `__del__`을 통한 객체 부활 때문에 5회를 유지합니다. 많은 pytester 실행을 일으키는 테스트 스위트가 눈에 띄게 빨라질 수 있습니다.
- [#14461](https://github.com/pytest-dev/pytest/issues/14461): `dict` 인스턴스가 아닌 매핑 객체 간의 동등성 비교에 대한 단언 실패 설명을 개선했습니다.
- [#14513](https://github.com/pytest-dev/pytest/issues/14513): 서로를 재정의하는 픽스처 정의의 해석 순서를 이제 등록된 순서가 아니라 먼저 수집 트리에서의 *가시성*으로 결정합니다.

  더 구체적인 노드(예: 모듈이나 항목)에 대해 정의된 픽스처는 더 일반적인 노드(예: 세션)에 대해 같은 이름으로 정의된 픽스처보다 이제 항상 우선하며, 더 일반적인 쪽이 나중에 등록되었더라도 마찬가지입니다. 가시성을 비교할 수 없거나 가시성이 같은 픽스처는 “마지막에 등록된 것이 우선”이라는 기존 동작을 유지합니다. 이 변경은 같은 이름의 픽스처 여러 개를 프로그래밍 방식으로 등록하는 플러그인에만 영향을 줄 것으로 예상됩니다.
- [#14524](https://github.com/pytest-dev/pytest/issues/14524): Python 3.15 공식 지원을 추가했습니다.
- [#1764](https://github.com/pytest-dev/pytest/issues/1764): pytest를 호출한 방식에 따라 `pytest`, `python -m pytest`, `pytest.main()`을 표시하도록 argparse 프로그램 이름을 개선하여 도움말과 오류 메시지를 더 명확하게 했습니다.
- [#8265](https://github.com/pytest-dev/pytest/issues/8265): 모듈 수준 `__getattr__`이 `pytestmark`에 대해 `AttributeError`를 발생시키는 대신 `None`을 반환하면 `PytestCollectionWarning`을 냅니다.

  이전에는 이 경우 난해한 `TypeError: got None instead of Mark` 오류가 발생했습니다. 이제 pytest는 도움이 되는 경고를 내고 모듈 수집을 정상적으로 계속합니다.

### 버그 수정

- [#13192](https://github.com/pytest-dev/pytest/issues/13192): [`pytest.raises(match=...)`](reference/reference.md#pytest.raises "pytest.raises")에서 `|`(파이프)가 이스케이프가 필요한 정규식 메타 문자로 취급되지 않던 문제를 수정했습니다.
- [#13484](https://github.com/pytest-dev/pytest/issues/13484): `Config.known_args_namespace`에서 `-W` 옵션 값이 중복되던 문제를 수정했습니다.
- [#13626](https://github.com/pytest-dev/pytest/issues/13626): `KeyboardInterrupt`나 조기 종료로 테스트가 중단된 뒤 함수 범위 픽스처 값이 계속 살아 있던 문제를 수정하여, 이들이 더 신속하게 해제될 수 있게 했습니다.
- [#13784](https://github.com/pytest-dev/pytest/issues/13784): `--capture=no`(`-s`)와 함께 사용할 때 `capteesys`가 출력을 두 번 내던 문제를 수정했습니다.
- [#13817](https://github.com/pytest-dev/pytest/issues/13817): 옵션 인수의 초기화가 실패할 때 부차적인 `AttributeError`가 원래 오류를 가리던 문제를 수정했습니다.
- [#13884](https://github.com/pytest-dev/pytest/issues/13884): 클라이언트 코드에서 `builtins.compile`이 재정의되어 드물게 발생하던 내부 IndexError를 수정했습니다.
- [#13885](https://github.com/pytest-dev/pytest/issues/13885): 클래스가 [`unittest.skip()`](../python/library/unittest.md#unittest.skip "(python에서)")이나 [`unittest.skipIf()`](../python/library/unittest.md#unittest.skipIf "(python에서)")로 데코레이트되어 있어도 [`unittest.TestCase`](../python/library/unittest.md#unittest.TestCase "(python에서)") 클래스 안에 정의된 autouse 픽스처가 실행되던 문제(pytest 8.1.0부터의 회귀)를 수정했습니다.
- [#13917](https://github.com/pytest-dev/pytest/issues/13917): [`unittest.SkipTest`](../python/library/unittest.md#unittest.SkipTest "(python에서)")를 더 이상 대화형 예외로 간주하지 않습니다. 즉 [`pytest_exception_interact`](reference/reference.md#std-hook-pytest_exception_interact)가 더 이상 이에 대해 호출되지 않습니다.
- [#13963](https://github.com/pytest-dev/pytest/issues/13963): 컨텍스트에 JSON으로 직렬화할 수 없는 객체가 포함된 경우 [pytest-xdist](https://pypi.org/project/pytest-xdist)로 서브테스트를 실행할 때의 문제를 수정했습니다.

  [pytest-dev/pytest-xdist#1273](https://github.com/pytest-dev/pytest-xdist/issues/1273)을 수정합니다.
- [#14004](https://github.com/pytest-dev/pytest/issues/14004): [`testpaths`](reference/reference.md#confval-testpaths)가 [rootdir](reference/customize.md#rootdir) 바깥을 가리킬 때의 conftest.py 픽스처 범위 지정을 수정했습니다.

  이전에는 `../tests/sdk` 같은 상대 `testpaths`를 사용할 때 중첩된 conftest.py 파일의 픽스처가 형제 디렉터리로 잘못 새어 나갔습니다.

  이제 conftest 픽스처는 [`Directory`](reference/reference.md#pytest.Directory "pytest.Directory") 수집 중에 파싱되며, 올바른 범위 지정을 위해 `Directory` 노드를 사용합니다.
- [#14050](https://github.com/pytest-dev/pytest/issues/14050): 단언 실패에서 딕셔너리 차이를 정렬된 순서 대신 원래의 키 삽입 순서로 표시합니다.
- [#14080](https://github.com/pytest-dev/pytest/issues/14080): `Pytester.makepyfile`과 `Pytester.maketxtfile` 메서드에 빠져 있던 타입 어노테이션을 수정했습니다.
- [#14114](https://github.com/pytest-dev/pytest/issues/14114): [`pytest_fixture_post_finalizer`](reference/reference.md#std-hook-pytest_fixture_post_finalizer)에서 발생한 예외가 더 이상 픽스처의 해체를 막아 이후 테스트에서 추가 오류를 일으키지 않습니다.
- [#14161](https://github.com/pytest-dev/pytest/issues/14161): 기반 `setattr()` 호출이 실패할 때(예: 불변 대상) [`monkeypatch.setattr()`](reference/reference.md#pytest.MonkeyPatch.setattr "pytest.MonkeyPatch.setattr")이 실행 취소 스택에 오래된 항목을 남겨 해체 중에 `AttributeError` 크래시를 일으키던 문제를 수정했습니다.
- [#14214](https://github.com/pytest-dev/pytest/issues/14214): 단언 상세도가 전달되지 않아 [`pytest.raises()`](reference/reference.md#pytest.raises "pytest.raises") match diff의 `-v` 힌트가 동작하지 않던 문제를 수정했습니다.
- [#14234](https://github.com/pytest-dev/pytest/issues/14234): [@pytest.mark.parametrize(ids=…)](reference/reference.md#pytest-mark-parametrize-ref) 타이핑에서 [pytest.HIDDEN_PARAM](reference/reference.md#hidden-param)을 허용합니다.
- [#14248](https://github.com/pytest-dev/pytest/issues/14248): 직접 매개변수화로 인해 정적 픽스처 클로저([`request.fixturenames`](reference/reference.md#pytest.FixtureRequest.fixturenames "pytest.FixtureRequest.fixturenames")에 반영됨)에서 재정의된 픽스처가 전이적으로 요청하는 픽스처가 누락되던 문제를 수정했습니다.
- [#14263](https://github.com/pytest-dev/pytest/issues/14263): 종료자에서 발생한 처리 불가(unraisable) 예외를 이제 pytest가 세션용으로 설치한 경고 필터를 해체하기 전에 `pytest_unconfigure` 중에 수집합니다. 이전에는 다른 플러그인의 정리와의 상대적 순서가 보장되지 않는 정리 콜백에서 수집이 실행되어, 예외가 드러나기 전에 활성 `error` 필터가 제거되고 늦은 리소스 누수가 조용히 통과할 수 있었습니다. 이제 `-W error` 필터 또는 [`pytest.PytestUnraisableExceptionWarning`](reference/reference.md#pytest.PytestUnraisableExceptionWarning "pytest.PytestUnraisableExceptionWarning")과 일치하는 모든 필터는 플러그인 정리 순서와 관계없이 이러한 예외를 실패로 승격시킵니다.
- [#14377](https://github.com/pytest-dev/pytest/issues/14377): `terminalreporter` 플러그인이 비활성화된 상태에서 단언문이 실패할 때 `Config.get_terminal_writer`에서 발생하던 크래시를 수정했습니다.
- [#14381](https://github.com/pytest-dev/pytest/issues/14381): `-V`(`--version`의 짧은 형태)가 현재 버전을 올바르게 표시하도록 수정했습니다.
- [#14389](https://github.com/pytest-dev/pytest/issues/14389): 일치하지 않은 예외를 결과 `AssertionError`의 원인으로 표시하지 않도록 [`pytest.raises(..., match=...)`](reference/reference.md#pytest.raises "pytest.raises") 실패를 개선했습니다.
- [#14392](https://github.com/pytest-dev/pytest/issues/14392): [`pytest.raises(match=...)`](reference/reference.md#pytest.raises "pytest.raises")의 “완전히 이스케이프됨” 감지 버그로 인해, 원시 문자열 diff를 표시해야 할 때 정규식 diff가 표시되는 경우가 있던 문제를 수정했습니다.
- [#14442](https://github.com/pytest-dev/pytest/issues/14442): [`addopts`](reference/reference.md#confval-addopts)를 통해 지정한 [`--strict-markers`](reference/reference.md#cmdoption-strict-markers)와 [`--strict-config`](reference/reference.md#cmdoption-strict-config)가 조용히 무시되던 pytest 9.0의 회귀를 수정했습니다.

  pytest 9.0 이상을 대상으로 한다면 [`strict_markers`](reference/reference.md#confval-strict_markers)와 [`strict_config`](reference/reference.md#confval-strict_config), 또는 [엄격 모드](explanation/goodpractices.md#strict-mode)를 사용하는 것이 더 좋습니다.
- [#14456](https://github.com/pytest-dev/pytest/issues/14456): [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx")가 `__array_interface__`가 있는 타입을 numpy와 유사한 배열로 인식하지 못하던 문제를 수정했습니다.
- [#14474](https://github.com/pytest-dev/pytest/issues/14474): 식별자의 백슬래시 문자와 문자열 리터럴 인수를 모두 포함하는 `-k` 및 `-m` 표현식이 이스케이프에 관한 `SyntaxError`를 잘못 발생시키던 회귀를 수정했습니다.
- [#14483](https://github.com/pytest-dev/pytest/issues/14483): JUnit XML 보고서가 테스트 실패 메시지의 높은 유니코드 코드 포인트(이모지 같은 보충 평면 문자)를 잘못 이스케이프하던 문제를 수정했습니다. [@EternalRights](https://github.com/sponsors/EternalRights)님 작성.
- [#14492](https://github.com/pytest-dev/pytest/issues/14492): `Code.getargs()`가 `*args` 및/또는 `**kwargs`가 있는 함수에 대해 반환하는 인수 튜플에 지역 변수 이름을 잘못 포함하던 문제를 수정했습니다. 이 메서드는 `co_flags` 비트마스크 값(`4`와 `8`)을 `bool()`을 통해 `1`로 변환하는 대신 그대로 개수로 사용했으며, `var=True`일 때 `co_kwonlyargcount`를 고려하지 않았습니다.
- [#3697](https://github.com/pytest-dev/pytest/issues/3697): 이제 전파하지 않는 로거에서도 로깅 캡처가 동작합니다. 이전에는 루트 로거에 도달한 로그만 캡처되었습니다. 여기에는 [`caplog`](reference/reference.md#std-fixture-caplog)와 “Captured log calls” 테스트 보고가 포함됩니다.
- [#3850](https://github.com/pytest-dev/pytest/issues/3850): JUnit XML 보고서 수정: `<testsuite>` 요소의 `tests` 어트리뷰트가 이제 항상 파일 안의 `<testcase>` 요소 수와 일치합니다. 일부 경우(테스트는 통과했지만 해체 중 실패) `tests` 어트리뷰트가 XML 파일에 테스트 케이스 수를 잘못 보고했습니다.
- [#5848](https://github.com/pytest-dev/pytest/issues/5848): 일부 경우에 같은 픽스처 해체에 대해 [`pytest_fixture_post_finalizer`](reference/reference.md#std-hook-pytest_fixture_post_finalizer)가 더 이상 추가로 호출되지 않습니다.
- [#719](https://github.com/pytest-dev/pytest/issues/719): 뒤에 쉼표가 붙은 문자열 argnames(예: `"arg,"`)를 사용할 때 [@pytest.mark.parametrize](reference/reference.md#pytest-mark-parametrize-ref)가 단일 요소 튜플 값을 언패킹하지 않던 문제를 수정했습니다.

  뒤에 쉼표가 붙은 형식은 이제 튜플 형식 `("arg",)`와 똑같이 올바르게 동작하여, argvalues를 언패킹할 튜플의 리스트로 취급합니다.

### 문서 개선

- [#11022](https://github.com/pytest-dev/pytest/issues/11022): 표준 라이브러리 함수를 몽키패치할 때의 더 안전한 대안과 범위에 관한 안내를 문서화했습니다.
- [#11307](https://github.com/pytest-dev/pytest/issues/11307): `@pytest.hookimpl(specname=...)`이 `pytest_`로 시작하는 함수 이름에서만 동작한다는 점을 문서화했습니다.
- [#13038](https://github.com/pytest-dev/pytest/issues/13038): doctest가 매개변수화된 autouse 픽스처를 포함해 매개변수화된 픽스처를 지원하지 않는다는 점을 문서화했습니다.
- [#13155](https://github.com/pytest-dev/pytest/issues/13155): `request` 픽스처가 `request.param`을 통해 간접 매개변수화 값을 제공하는 방식을 명확히 했습니다.
- [#13304](https://github.com/pytest-dev/pytest/issues/13304): `conftest.py` 파일에 정의된 훅 구현은 다른 플러그인의 `pytest_addoption()` 실행 중에는 사용할 수 없다는 점을 문서에서 명확히 했습니다. conftest 파일은 내장 및 서드파티 플러그인이 초기화된 뒤에 발견되고 로드되기 때문입니다. 다만 최초 conftest 파일 자체는 `pytest_addoption()`을 구현하여 자체 명령줄 옵션을 추가할 수 있습니다.
- [#13902](https://github.com/pytest-dev/pytest/issues/13902): 문서에서 서브테스트 진행 표시가 나타나는 방식을 명확히 했습니다.
- [#14012](https://github.com/pytest-dev/pytest/issues/14012): API 참조의 [설정 옵션](reference/reference.md#ini-options-ref) 절이 이제 모든 구성 옵션의 타입과 기본값을 명시합니다.
- [#14148](https://github.com/pytest-dev/pytest/issues/14148): `cacheprovider` 플러그인이 비활성화되었을 때의 안전한 `pytestconfig.cache` 접근 패턴을 문서화했습니다.
- [#14303](https://github.com/pytest-dev/pytest/issues/14303): 문서를 이제 Sphinx >= 9로 빌드합니다.
- [#14465](https://github.com/pytest-dev/pytest/issues/14465): 훅 사용법 페이지가 이전 레이아웃의 무관한 2017년경 커밋 대신 `pytest-xdist`의 `v3.8.0` 태그에 있는 `newhooks.py` 파일로 연결되도록 업데이트했습니다. 태그를 가리키면 예제가 사용자가 실제로 설치하는 버전과 동기화된 상태를 유지하면서도 프로젝트의 main 브랜치가 나아가도 안정적으로 유지됩니다.

### 기타 내부 변경 사항

- [#14582](https://github.com/pytest-dev/pytest/issues/14582): 요청된 모든 트레이스백 스타일을 실행하도록 재귀 트레이스백 테스트를 개선했습니다.

## pytest 9.0.3 (2026-04-07)

### 버그 수정

- [#12444](https://github.com/pytest-dev/pytest/issues/12444): [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx")를 수정하여 이제 비교할 때 [`Mapping`](../python/library/collections.abc.md#collections.abc.Mapping "(python에서)") 키 순서를 올바르게 고려합니다.
- [#13634](https://github.com/pytest-dev/pytest/issues/13634): `-p no:` 옵션을 사용해 `conftest.py` 파일을 차단하는 것을 이제 명시적으로 허용하지 않습니다.

  이전에는 플러그인 로딩 중에 내부 단언 실패가 발생했습니다.

  pytest는 이제 conftest 파일은 플러그인이 아니며 `-p`로 비활성화할 수 없다고 설명하는 명확한 `UsageError`를 발생시킵니다.
- [#13734](https://github.com/pytest-dev/pytest/issues/13734): 테스트가 `__tracebackhide__ = True`인 상태로 exceptiongroup을 발생시킬 때의 크래시를 수정했습니다.
- [#14195](https://github.com/pytest-dev/pytest/issues/14195): `unittest.TestCase.subTest()`에 전달된 문자열이 아닌 메시지가 출력되지 않던 문제를 수정했습니다.
- [#14343](https://github.com/pytest-dev/pytest/issues/14343): 안전하지 않은 임시 디렉터리 사용을 수정했습니다(CVE-2025-71176).

### 문서 개선

- [#13388](https://github.com/pytest-dev/pytest/issues/13388): `-p`와 `PYTEST_PLUGINS` 플러그인 로딩의 차이에 관한 문서를 명확히 하고 잘못된 `-p` 예제를 수정했습니다.
- [#13731](https://github.com/pytest-dev/pytest/issues/13731): [테스트 함수에서 캡처된 출력에 접근하기](how-to/capture-stdout-stderr.md#accessing-captured-output)에서 캡처 픽스처(예: `capsys`와 `capfd`)가 `-s` / `--capture=no` 명령줄 옵션보다 우선한다는 점을 명확히 했습니다.
- [#14088](https://github.com/pytest-dev/pytest/issues/14088): 기본 [`pytest_collection`](reference/reference.md#std-hook-pytest_collection) 훅이 [`pytest_collection_finish`](reference/reference.md#std-hook-pytest_collection_finish)를 호출한 뒤가 아니라 호출하기 전에 `session.items`를 설정한다는 점을 명확히 했습니다.
- [#14255](https://github.com/pytest-dev/pytest/issues/14255): TOML 정수 로그 수준은 따옴표로 묶어야 합니다. 참조 문서를 업데이트했습니다.

### 기여자를 위한 변경 사항

- [#12689](https://github.com/pytest-dev/pytest/issues/12689): 테스트 보고서를 이제 GitHub Actions에서 Codecov로 게시합니다. 테스트 통계는 [웹 인터페이스에서](https://app.codecov.io/gh/pytest-dev/pytest/tests) 볼 수 있습니다.

  [@aleguy02](https://github.com/sponsors/aleguy02)님 작성

## pytest 9.0.2 (2025-12-06)

### 버그 수정

- [#13896](https://github.com/pytest-dev/pytest/issues/13896): pytest 9.0.0에서 추가된 터미널 진행률 기능이 일부 터미널 에뮬레이터와의 호환성 문제로 Windows를 제외하고 기본적으로 비활성화되었습니다.

  `-p terminalprogress`를 전달하여 다시 활성화할 수 있습니다. 앞으로 호환성이 개선되면 다시 기본으로 활성화할 수도 있습니다.

  또한 환경 변수 `TERM`이 `dumb`이면 플러그인이 활성화되어 있더라도 이스케이프 코드를 더 이상 내보내지 않습니다.
- [#13904](https://github.com/pytest-dev/pytest/issues/13904): API 참조에서 [`tmp_path_retention_count`](reference/reference.md#confval-tmp_path_retention_count) 설정의 TOML 타입을 숫자에서 문자열로 수정했습니다.
- [#13946](https://github.com/pytest-dev/pytest/issues/13946): 비공개 `config.inicfg` 어트리뷰트가 pytest 9.0.0에서 호환성을 깨는 방식으로 변경되었습니다. 생태계에서 사용되고 있으므로 이제 호환성 심(shim)을 사용해 동작하도록 복원했습니다. pytest 9.1에서 사용 중단되고 pytest 10에서 제거됩니다.
- [#13965](https://github.com/pytest-dev/pytest/issues/13965): Python 3.10에서 `unittest` 서브테스트를 처리할 때의 이차 시간 동작을 수정했습니다.

### 문서 개선

- [#4492](https://github.com/pytest-dev/pytest/issues/4492): API 참조가 이제 상호 참조할 수 있는 [pytest의 명령줄 플래그](reference/reference.md#command-line-flags) 문서를 포함합니다.

## pytest 9.0.1 (2025-11-12)

### 버그 수정

- [#13895](https://github.com/pytest-dev/pytest/issues/13895): `raise unittest.SkipTest`를 통한 테스트 건너뛰기 지원을 복원했습니다.
- [#13896](https://github.com/pytest-dev/pytest/issues/13896): pytest 9.0에서 추가된 터미널 진행률 플러그인이 이제 iTerm2가 감지되면 자동으로 비활성화됩니다. 원하는 기능 대신 데스크톱 알림을 생성했기 때문입니다.
- [#13904](https://github.com/pytest-dev/pytest/issues/13904): API 참조에서 상세도 설정의 TOML 타입을 숫자에서 문자열로 수정했습니다.
- [#13910](https://github.com/pytest-dev/pytest/issues/13910): 일부 이전 Python 3.12 및 3.13 포인트 버전에서 발생하던 `UserWarning: Do not expect file_or_dir`을 수정했습니다.

### 패키징 업데이트 및 다운스트림을 위한 참고 사항

- [#13933](https://github.com/pytest-dev/pytest/issues/13933): 릴리스 과정의 일부로 원하는 버전 문자열을 `SETUPTOOLS_SCM_PRETEND_VERSION_FOR_PYTEST` 환경 변수를 통해 package_env에 전달할 수 있도록 tox 구성을 조정했습니다. [@webknjaz](https://github.com/sponsors/webknjaz)님 작성.

### 기여자를 위한 변경 사항

- [#13891](https://github.com/pytest-dev/pytest/issues/13891), [#13942](https://github.com/pytest-dev/pytest/issues/13942): 릴리스 자동화의 CI/CD 부분이 이제 디스크에 Git 체크아웃이 없어도 GitHub 릴리스를 생성할 수 있습니다. [@bluetech](https://github.com/sponsors/bluetech)님과 [@webknjaz](https://github.com/sponsors/webknjaz)님 작성.
- [#13933](https://github.com/pytest-dev/pytest/issues/13933): 릴리스 과정의 일부로 원하는 버전 문자열을 `SETUPTOOLS_SCM_PRETEND_VERSION_FOR_PYTEST` 환경 변수를 통해 package_env에 전달할 수 있도록 tox 구성을 조정했습니다. [@webknjaz](https://github.com/sponsors/webknjaz)님 작성.

## pytest 9.0.0 (2025-11-05)

### 새 기능

- [#1367](https://github.com/pytest-dev/pytest/issues/1367): **서브테스트 지원**을 추가했습니다.

  [서브테스트](how-to/subtests.md#subtests)는 매개변수화의 대안으로, 수집 시점에 매개변수화 값을 모두 알 수 없는 상황에서 유용합니다.

  예제:

  ```python
  def contains_docstring(p: Path) -> bool:
      """Return True if the given Python file contains a top-level docstring."""
      ...

  def test_py_files_contain_docstring(subtests: pytest.Subtests) -> None:
      for path in Path.cwd().glob("*.py"):
          with subtests.test(path=str(path)):
              assert contains_docstring(path)
  ```

  각 단언 실패나 오류는 컨텍스트 관리자가 잡아 개별적으로 보고하므로, docstring이 빠진 모든 파일을 명확하게 파악할 수 있습니다.

  또한 이제 [`unittest.TestCase.subTest()`](../python/library/unittest.md#unittest.TestCase.subTest "(python에서)")도 지원됩니다.

  이 기능은 원래 별도의 플러그인 [pytest-subtests](https://github.com/pytest-dev/pytest-subtests)로 구현되었으나 이후 코어에 병합되었습니다.

  참고

  이 기능은 실험적이며 향후 릴리스에서 발전할 가능성이 큽니다. 이는 실패 시 서브테스트를 보고하는 방식을 변경할 수 있다는 뜻이며, 기능과 사용 방법은 안정적입니다.
- [#13743](https://github.com/pytest-dev/pytest/issues/13743): **네이티브 TOML 구성 파일** 지원을 추가했습니다.

  pytest는 버전 6부터 `pyproject.toml` 파일의 `[tool.pytest.ini_options]` 아래에서 구성을 지원하지만, 모든 구성 값을 문자열이나 문자열 리스트로 취급하는 “INI 호환 모드”로 동작합니다. 이제 pytest는 네이티브 TOML 데이터 모델을 지원합니다.

  `pyproject.toml`에서 네이티브 TOML 구성은 `[tool.pytest]` 테이블 아래에 있습니다.

  ```toml
  # pyproject.toml
  [tool.pytest]
  minversion = "9.0"
  addopts = ["-ra", "-q"]
  testpaths = [
      "tests",
      "integration",
  ]
  ```

  `[tool.pytest.ini_options]` 테이블은 계속 지원되지만, 두 테이블을 동시에 사용할 수는 없습니다.

  별도의 구성 파일을 선호하거나 `pyproject.toml`을 사용하지 않는다면 `pytest.toml` 또는 `.pytest.toml`을 사용할 수 있습니다:

  ```toml
  # pytest.toml or .pytest.toml
  [pytest]
  minversion = "9.0"
  addopts = ["-ra", "-q"]
  testpaths = [
      "tests",
      "integration",
  ]
  ```

  문서는 이제 (경우에 따라) TOML과 INI 형식의 구성 조각을 모두 탭 인터페이스로 보여 줍니다.

  전체 내용은 [설정 파일 형식](reference/customize.md#config-file-formats)를 참고하세요.
- [#13823](https://github.com/pytest-dev/pytest/issues/13823): [`strict`](reference/reference.md#confval-strict) 구성 옵션으로 활성화하는 **“엄격 모드”**를 추가했습니다.

  `true`로 설정하면 [`strict`](reference/reference.md#confval-strict) 옵션은 현재 다음을 활성화합니다

  - [`strict_config`](reference/reference.md#confval-strict_config)
  - [`strict_markers`](reference/reference.md#confval-strict_markers)
  - [`strict_parametrization_ids`](reference/reference.md#confval-strict_parametrization_ids)
  - [`strict_xfail`](reference/reference.md#confval-strict_xfail)

  개별 엄격성 옵션을 명시적으로 설정하여 전역 [`strict`](reference/reference.md#confval-strict) 설정을 재정의할 수 있습니다.

  이전에 사용 중단되었던 `--strict` 명령줄 플래그가 이제 엄격 모드를 활성화합니다.

  앞으로 pytest가 새로운 엄격성 옵션을 추가하면 엄격 모드에서 그 옵션도 활성화됩니다. 따라서 pytest의 고정된(pinned/locked) 버전을 사용하거나, 새로운 엄격성 옵션이 추가될 때 선제적으로 도입하려는 경우에만 엄격 모드를 활성화해야 합니다.

  자세한 내용은 [pytest의 엄격 모드 사용하기](explanation/goodpractices.md#strict-mode)를 참고하세요.
- [#13737](https://github.com/pytest-dev/pytest/issues/13737): [`strict_parametrization_ids`](reference/reference.md#confval-strict_parametrization_ids) 구성 옵션을 추가했습니다.

  이를 설정하면 pytest는 고유하지 않은 매개변수 집합 ID를 감지했을 때 `0`, `1`, …을 덧붙여 자동으로 고유하게 만드는 대신 오류를 냅니다. 의도하지 않은 중복을 잡는 데 특히 유용할 수 있습니다.
- [#13072](https://github.com/pytest-dev/pytest/issues/13072): [OSC 9;4;](https://conemu.github.io/en/AnsiEscapeCodes.html#ConEmu_specific_OSC) ANSI 시퀀스를 사용해 **터미널 탭에 테스트 세션 진행률**을 표시하는 기능을 지원합니다.

  **참고**: *이 기능은 일부 터미널 에뮬레이터와의 호환성 문제로 버전 9.0.2에서 Windows를 제외하고 기본적으로 비활성화되었습니다. 다음을 전달하여 다시 활성화할 수 있습니다:* `-p terminalprogress`. *앞으로 호환성이 개선되면 다시 기본으로 활성화할 수도 있습니다.*

  ConEmu, Gnome Terminal, Ptyxis, Windows Terminal, Kitty, Ghostty 같은 지원되는 터미널 에뮬레이터에서 pytest를 실행하면 터미널 탭이나 창에 진행률이 표시되어 pytest의 진행 상황을 한눈에 살펴볼 수 있습니다.

  이 기능은 TTY에서 실행할 때 자동으로 활성화됩니다. 내부 플러그인으로 구현되어 있습니다. 필요하면 다음과 같이 비활성화할 수 있습니다: - 사용자 수준에서는 명령줄에서 `-p no:terminalprogress`를 사용하거나 환경 변수 `PYTEST_ADDOPTS='-p no:terminalprogress'`를 통해. - 프로젝트 구성 수준에서는 `addopts = "-p no:terminalprogress"`를 사용하여.
- [#478](https://github.com/pytest-dev/pytest/issues/478): 구성에서 [`consider_namespace_packages`](reference/reference.md#confval-consider_namespace_packages)가 `true`일 때 PEP420(암묵적 네임스페이스 패키지)을 `--pyargs` 대상으로 지원합니다.

  이전에는 이 옵션이 패키지 임포트에만 영향을 주었지만, 이제 테스트 발견에도 영향을 줍니다.
- [#13678](https://github.com/pytest-dev/pytest/issues/13678): 교착 상태에서 타임아웃 이후 `faulthandler`가 `pytest` 프로세스를 중단시킬 수 있도록 하는 새 [`faulthandler_exit_on_timeout`](reference/reference.md#confval-faulthandler_exit_on_timeout) 구성 옵션을 추가했습니다. 기본값은 “false”입니다.

  이전에는 `faulthandler` 타임아웃이 모든 스레드의 트레이스백을 stderr에 덤프하기만 하고 `pytest` 프로세스를 중단시키지는 않았습니다.

  [@ogrisel](https://github.com/sponsors/ogrisel)님 작성.
- [#13829](https://github.com/pytest-dev/pytest/issues/13829): [`Parser.addini()`](reference/reference.md#pytest.Parser.addini "pytest.Parser.addini")의 `aliases` 매개변수를 통한 구성 옵션 별칭 지원을 추가했습니다.

  플러그인은 이제 구성 옵션의 대체 이름을 등록할 수 있어, 구성 이름 지정이 더 유연해지고 옵션 이름을 바꿀 때 하위 호환성을 지원할 수 있습니다. 구성 파일에 정규 이름과 별칭이 모두 지정되면 항상 정규 이름이 우선합니다.

### 기존 기능의 개선

- [#13330](https://github.com/pytest-dev/pytest/issues/13330): pytest 구성이 둘 이상의 파일에 흩어져 있으면(예를 들어 `pytest.ini` 파일과 `[tool.pytest.ini_options]` 테이블이 있는 `pyproject.toml`이 모두 있는 경우) 이제 그중 하나만 실제로 사용된다는 점을 사용자에게 더 분명히 알리는 경고를 출력합니다.

  [@sgaist](https://github.com/sponsors/sgaist)님 작성
- [#13574](https://github.com/pytest-dev/pytest/issues/13574): 단일 인수 `--version`이 더 이상 전체 플러그인 인프라를 로드하지 않아, pytest 버전만 표시할 때 더 빠르고 안정적입니다.

  `--version`을 두 번 전달하면(예: `pytest --version --version`) pytest 버전과 플러그인 정보를 모두 표시하는 원래 동작을 유지합니다.

  참고

  `--version`은 이제 초기에 처리되므로 명령줄을 통해 직접 전달할 때만 효과가 있습니다. [`PYTEST_ADDOPTS`](reference/reference.md#envvar-PYTEST_ADDOPTS)나 [`addopts`](reference/reference.md#confval-addopts) 같은 다른 방식으로 설정하면 동작하지 않습니다.
- [#13823](https://github.com/pytest-dev/pytest/issues/13823): `xfail_strict` 옵션의 별칭으로 [`strict_xfail`](reference/reference.md#confval-strict_xfail), `--strict-config` 플래그의 별칭으로 [`strict_config`](reference/reference.md#confval-strict_config), `--strict-markers` 플래그의 별칭으로 [`strict_markers`](reference/reference.md#confval-strict_markers)를 추가했습니다. 이로써 모든 엄격성 옵션이 일관되게 `strict_` 접두사가 붙은 구성 옵션을 갖습니다.
- [#13700](https://github.com/pytest-dev/pytest/issues/13700): `--quiet`가 주어지면 `--junitxml`이 pytest 세션 끝에 더 이상 `generated xml file` 요약을 출력하지 않습니다.
- [#13732](https://github.com/pytest-dev/pytest/issues/13732): 이전에는 경고를 필터링할 때 필터가 임포트할 수 없는 클래스를 참조하면 pytest가 실패했습니다. 이제는 문제를 알리는 메시지만 출력합니다.
- [#13859](https://github.com/pytest-dev/pytest/issues/13859): 정규식 `match`가 실패할 때 `pytest.raises()`의 오류 메시지를 명확히 했습니다.
- [#13861](https://github.com/pytest-dev/pytest/issues/13861): 테스트의 예상 오류 메시지 문장 구조를 개선했습니다. 이전에는 오류 메시지가 “expected exception must be <expected>, but got <actual>”이었습니다. 이제는 “Expected <expected>, but got <actual>”입니다.

### 제거 및 하위 호환되지 않는 변경 사항

- [#12083](https://github.com/pytest-dev/pytest/issues/12083): `pytest a/ a/b` 같은 호출에서 `a/b`의 테스트만 실행되고 `a/` 아래의 다른 테스트는 실행되지 않던 버그를 수정했습니다.

  이 수정에는 이렇게 겹치는 인수와 중복을 처리하는 방식에 대한 몇 가지 호환성을 깨는 변경이 수반됩니다:

  1. `pytest a/b a/` 또는 `pytest a/ a/b`는 `pytest a`와 같습니다. 한 인수가 다른 인수와 겹치면 접두사만 남습니다.
  2. `pytest x.py x.py`는 `pytest x.py`와 같습니다. 이전에는 그러한 호출이 파일의 테스트를 두 번 실행하라는 명시적 요청으로 간주되었습니다.

  이러한 동작에 의존한다면 (버그를 포함해) 기존 동작을 유지하는 [–keep-duplicates](example/pythoncollection.md#duplicate-paths)의 사용을 고려하세요.
- [#13719](https://github.com/pytest-dev/pytest/issues/13719): 수명이 종료됨에 따라 Python 3.9 지원을 중단했습니다.
- [#13766](https://github.com/pytest-dev/pytest/issues/13766): 이전에는 환경 변수 `$CI`나 `$BUILD_NUMBER` 중 하나가 정의되어 있으면 pytest가 CI/CD 환경에서 실행 중이라고 가정했습니다. 이제 CI 모드는 이 변수 중 적어도 하나가 정의되어 있고 *비어 있지 않은* 값으로 설정된 경우에만 활성화됩니다.
- 비공개 `config.args` 어트리뷰트는 이전에 `pathlib.Path` 인스턴스를 포함할 수 있었지만, 이제 문자열만 포함할 수 있습니다.
- [#13779](https://github.com/pytest-dev/pytest/issues/13779): **PytestRemovedIn9Warning 사용 중단 경고가 이제 기본적으로 오류입니다.**

  사용 중단된 기능을 가능한 한 혼란 없이 제거하려는 계획에 따라, `PytestRemovedIn9Warning` 타입의 모든 경고는 이제 기본적으로 경고 메시지 대신 오류를 냅니다.

  **영향을 받는 기능은 pytest 9.1에서 실제로 제거됩니다**. 기존 코드를 업데이트하는 방법은 문서의 [사용 중단과 제거](deprecations.md#deprecations) 절을 참고하세요.

  pytest `9.0.X` 계열에서는 임시방편으로 `pytest.ini` 파일에 다음을 추가하여 오류를 다시 경고로 바꿀 수 있습니다:

  ```ini
  [pytest]
  filterwarnings =
      ignore::pytest.PytestRemovedIn9Warning
  ```

  그러나 이 방법은 pytest `9.1`이 릴리스되면 더 이상 동작하지 않습니다.

  특정 기능의 제거에 대해 **우려되는 점이 있다면** [#13779](https://github.com/pytest-dev/pytest/issues/13779)에 댓글을 남겨 주세요.

### 사용 중단(다음 메이저 릴리스에서 제거)

- [#13807](https://github.com/pytest-dev/pytest/issues/13807): [`monkeypatch.syspath_prepend()`](reference/reference.md#pytest.MonkeyPatch.syspath_prepend "pytest.MonkeyPatch.syspath_prepend")가 이제 앞에 추가된 경로에 레거시 네임스페이스 패키지(`pkg_resources.declare_namespace()`를 사용하는 패키지)가 포함되어 있으면 사용 중단 경고를 냅니다. 사용자는 네이티브 네임스페이스 패키지([**PEP 420**](https://peps.python.org/pep-0420/))로 마이그레이션해야 합니다. 자세한 내용은 [레거시 네임스페이스 패키지에서의 monkeypatch.syspath_prepend](deprecations.md#monkeypatch-fixup-namespace-packages)를 참고하세요.

### 버그 수정

- [#13445](https://github.com/pytest-dev/pytest/issues/13445): [`pytest.skip()`](reference/reference.md#pytest.skip "pytest.skip")과 관련 함수들의 타입 어노테이션이 더 많은 타입 검사기에서 동작하도록 사양을 더 잘 준수하게 만들었습니다.
- [#13537](https://github.com/pytest-dev/pytest/issues/13537): 해체에서 `Skipped` 예외만 있는 [`ExceptionGroup`](../python/builtins/exceptions.md#ExceptionGroup "(python에서)")이 올바르게 처리되지 않고 오류로 표시되던 버그를 수정했습니다.
- [#13598](https://github.com/pytest-dev/pytest/issues/13598): 짧은 경로와 심볼릭 링크가 관련될 때 Windows에서 발생할 수 있던 수집 혼동을 수정했습니다.
- [#13716](https://github.com/pytest-dev/pytest/issues/13716): `pytest x.py[a]` 같은 의미 없는 호출(파일은 매개변수화할 수 없음)이 조용히 `pytest x.py`로 취급되던 버그를 수정했습니다. 이제 이는 사용법 오류입니다.
- [#13722](https://github.com/pytest-dev/pytest/issues/13722): 길이가 다른 매핑에 [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx")를 사용할 때 오해를 일으키던 단언 실패 메시지를 수정했습니다.
- [#13773](https://github.com/pytest-dev/pytest/issues/13773): 재정의된 픽스처가 요청하는 전이적 의존성을 올바르게 고려하도록 정적 픽스처 클로저 계산을 수정했습니다.
- [#13816](https://github.com/pytest-dev/pytest/issues/13816): [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx")를 수정하여 이제 키가 다른 매핑을 비교할 때 더 명확한 오류 메시지를 반환합니다.
- [#13849](https://github.com/pytest-dev/pytest/issues/13849): 숨김 `.pytest.ini` 파일을 이제 비어 있더라도 구성 파일로 인식합니다. 이는 숨김이 아닌 `pytest.ini`와의 불일치였습니다.
- [#13865](https://github.com/pytest-dev/pytest/issues/13865): `--tb=line`과 함께 사용할 때의 `--show-capture`를 수정했습니다.
- [#13522](https://github.com/pytest-dev/pytest/issues/13522): 하위 프로세스 모드의 [`pytester`](reference/reference.md#std-fixture-pytester)가 첫 번째를 제외한 모든 [`pytester.plugins`](reference/reference.md#pytest.Pytester.plugins "pytest.Pytester.plugins")를 무시하던 문제를 수정했습니다.

  하위 프로세스 모드의 [`pytester`](reference/reference.md#std-fixture-pytester)가 str이 아닌 [`pytester.plugins`](reference/reference.md#pytest.Pytester.plugins "pytest.Pytester.plugins")를 조용히 무시하던 문제를 수정했습니다. 이제는 대신 오류를 냅니다. 이 영향을 받는다면 플러그인을 이름으로 지정하거나, 영향을 받는 테스트가 대신 [`pytester.runpytest_inprocess`](reference/reference.md#pytest.Pytester.runpytest_inprocess "pytest.Pytester.runpytest_inprocess")를 명시적으로 사용하도록 바꾸세요.

### 패키징 업데이트 및 다운스트림을 위한 참고 사항

- [#13791](https://github.com/pytest-dev/pytest/issues/13791): `iniconfig`와 `packaging`의 최소 요구 버전을 각각 `1.0.1`과 `22.0.0`으로 올렸습니다.

### 기여자를 위한 변경 사항

- [#12244](https://github.com/pytest-dev/pytest/issues/12244): `TERM=dumb`일 때의 자체 테스트 실패를 수정했습니다.
- [#12474](https://github.com/pytest-dev/pytest/issues/12474): 저장소 문서에서 Sphinx 링크 검사를 실행하는 예약된 GitHub Action 워크플로를 추가했습니다.
- [#13621](https://github.com/pytest-dev/pytest/issues/13621): pytest 자체의 테스트 스위트가 이제 `lsof` 명령이 멈추는 경우(예: 도달할 수 없는 네트워크 파일 시스템 때문에)를 처리하며, 영향을 받는 자체 테스트는 10초 후 건너뜁니다.
- [#13638](https://github.com/pytest-dev/pytest/issues/13638): `scripts/prepare-release-pr.py`에서 사용 중단된 **gh pr new** 명령을 수정했습니다. 스크립트는 이제 GitHub CLI v2.0 이상과 호환되는 **gh pr create**를 사용합니다.
- [#13695](https://github.com/pytest-dev/pytest/issues/13695): CI의 `test_faulthandler.py::test_timeout`에서 출력이 잘리는 것을 피하기 위해 `Pytester.run`에서 `stdout`과 `stderr`를 플러시합니다. [@ogrisel](https://github.com/sponsors/ogrisel)님 작성.
- [#13771](https://github.com/pytest-dev/pytest/issues/13771): 거짓 음성을 피하기 위해 심볼릭 링크를 지원하지 않는 Windows 환경에서 `test_do_not_collect_symlink_siblings`를 건너뜁니다.
- [#13841](https://github.com/pytest-dev/pytest/issues/13841): pytest에 기여할 때 이제 `tox>=4`가 필요합니다.
- [#13625](https://github.com/pytest-dev/pytest/issues/13625): `cacheprovider.py`의 `pytest_addoption()`, `pytest_configure()`, `cacheshow()` 함수에 빠져 있던 docstring을 추가했습니다.

### 기타 내부 변경 사항

- [#13830](https://github.com/pytest-dev/pytest/issues/13830): 구성 재정의(`-o`/`--override-ini`)를 이제 [`config.getini()`](reference/reference.md#pytest.Config.getini "pytest.Config.getini") 중이 아니라 시작 중에 처리합니다.

## pytest 8.4.2 (2025-09-03)

### 버그 수정

- [#13478](https://github.com/pytest-dev/pytest/issues/13478): [`console_output_style`](reference/reference.md#confval-console_output_style)을 `times`로 사용하고 모듈을 건너뛸 때의 크래시를 수정했습니다.
- [#13530](https://github.com/pytest-dev/pytest/issues/13530): [`decimal.FloatOperation`](../python/library/decimal.md#decimal.FloatOperation "(python에서)") 트랩이 설정된 상태에서 [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx")와 [`decimal.Decimal`](../python/library/decimal.md#decimal.Decimal "(python에서)") 인스턴스를 사용할 때의 크래시를 수정했습니다.
- [#13549](https://github.com/pytest-dev/pytest/issues/13549): Python `3.14`에서 함수 시그니처를 검사할 때 더 이상 타입 어노테이션을 평가하지 않습니다.

  이로써 모듈이 `from __future__ import annotations`를 명시적으로 사용하지 않고 `if TYPE_CHECKING:` 블록 안에서 어노테이션용 타입을 임포트할 때 모듈 수집 중 발생하는 크래시를 방지합니다.
- [#13559](https://github.com/pytest-dev/pytest/issues/13559): [`pytest.Parser.addini()`](reference/reference.md#pytest.Parser.addini "pytest.Parser.addini")의 `type` 매개변수에 대한 `Literal` 타입 어노테이션에 빠져 있던 `int`와 `float` 변형을 추가했습니다.
- [#13563](https://github.com/pytest-dev/pytest/issues/13563): [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx")가 이제 NumPy가 이미 `sys.modules`에 있을 때만 `numpy`를 임포트합니다. 이는 `8.4.0`에서 도입된 무조건적 임포트 동작을 수정합니다.

### 문서 개선

- [#13577](https://github.com/pytest-dev/pytest/issues/13577): `pytest_generate_tests`는 테스트 모듈/클래스에서 발견되며, 다른 훅은 `conftest.py`나 플러그인에 있어야 한다는 점을 명확히 했습니다.

### 기여자를 위한 변경 사항

- [#13480](https://github.com/pytest-dev/pytest/issues/13480): 자체 테스트: `-Wdefault` 또는 이와 비슷한 재정의로 실행할 때의 몇 가지 테스트 실패를 수정했습니다.
- [#13547](https://github.com/pytest-dev/pytest/issues/13547): 자체 테스트: Python `3.14`에서 `test_doctest_unexpected_exception`의 예상 메시지를 바로잡았습니다.
- [#13684](https://github.com/pytest-dev/pytest/issues/13684): pytest 자체의 테스트 스위트가 `CI` 환경 변수의 존재에 영향을 받지 않게 했습니다. [@ogrisel](https://github.com/sponsors/ogrisel)님 작성.

## pytest 8.4.1 (2025-06-17)

### 버그 수정

- [#13461](https://github.com/pytest-dev/pytest/issues/13461): `_pytest.terminal.TerminalReporter.isatty`를 메서드로 호출할 수 있도록 바로잡았습니다. 이전에는 단순한 불리언이어서 `-o log_cli=true`를 사용할 때 올바른 코드를 깨뜨릴 수 있었습니다.
- [#13477](https://github.com/pytest-dev/pytest/issues/13477): pytest `8.4`에서 실수로 제거된 [`pytest.PytestReturnNotNoneWarning`](reference/reference.md#pytest.PytestReturnNotNoneWarning "pytest.PytestReturnNotNoneWarning")을 다시 도입했습니다.

  이 경고는 테스트 함수가 `None`이 아닌 값을 반환할 때 발생하며, 이는 초보자가 흔히 저지르는 실수입니다.

  자세한 내용은 [테스트 함수에서 None이 아닌 값 반환하기](how-to/assert.md#return-not-none)을 참고하세요.
- [#13497](https://github.com/pytest-dev/pytest/issues/13497): `Twisted 25+`와의 호환성을 수정했습니다.

### 문서 개선

- [#13492](https://github.com/pytest-dev/pytest/issues/13492): Windows에서 `faulthandler`가 동작하지 않는다는 오래된 경고를 수정했습니다.

## pytest 8.4.0 (2025-06-02)

### 제거 및 하위 호환되지 않는 변경 사항

- [#11372](https://github.com/pytest-dev/pytest/issues/11372): 적합한 플러그인이 설치되어 있지 않으면 비동기 테스트가 이제 경고 후 건너뛰는 대신 실패합니다.
- [#12346](https://github.com/pytest-dev/pytest/issues/12346): 테스트가 None이 아닌 값을 반환하면 이제 경고를 내는 대신 실패합니다.
- [#12874](https://github.com/pytest-dev/pytest/issues/12874): 수명 종료(2024-10-07)에 따라 Python 3.8 지원을 중단했습니다.
- [#12960](https://github.com/pytest-dev/pytest/issues/12960): yield가 포함된 테스트 함수는 이제 명시적인 오류를 일으킵니다. 이들은 pytest 4.0부터 실행되지 않았으며, 이전에는 예상된 실패와 사용 중단 경고로 표시되었습니다.

  자세한 내용은 [문서](deprecations.md#yield-tests-deprecated)를 참고하세요.

### 사용 중단(다음 메이저 릴리스에서 제거)

- [#10839](https://github.com/pytest-dev/pytest/issues/10839): 비동기 픽스처를 해석하는 `pytest_fixture_setup` 훅 없이 그 픽스처를 요청하면 이제 DeprecationWarning을 냅니다. 이는 동기 테스트가 비동기 픽스처를 요청할 때 가장 흔히 발생합니다. 비동기 pytest 플러그인을 사용하는 비동기 테스트나 픽스처가 있는 대다수 사용자에게는 영향이 없지만, 비표준 훅 설정이나 `autouse=True`에는 영향을 줄 수 있습니다. 이 경고를 우회하는 방법에 관한 안내는 [비동기 픽스처에 의존하는 동기 테스트](deprecations.md#sync-test-async-fixture)를 참고하세요.

### 새 기능

- [#11538](https://github.com/pytest-dev/pytest/issues/11538): [`ExceptionGroup`](../python/builtins/exceptions.md#ExceptionGroup "(python에서)")을 예상하기 위한 [`pytest.raises()`](reference/reference.md#pytest.raises "pytest.raises")의 대응물로 [`pytest.RaisesGroup`](reference/reference.md#pytest.RaisesGroup "pytest.RaisesGroup")을 추가했습니다. 또한 [`pytest.RaisesExc`](reference/reference.md#pytest.RaisesExc "pytest.RaisesExc")를 추가했으며, 이는 이제 [`pytest.raises()`](reference/reference.md#pytest.raises "pytest.raises")의 바탕이 되는 로직이고 [`pytest.RaisesGroup`](reference/reference.md#pytest.RaisesGroup "pytest.RaisesGroup")의 매개변수로 사용됩니다. `RaisesGroup`은 여러 다른 예상 예외, 중첩된 예외 그룹의 구조, [except*](../python/reference/compound_stmts.md#except-star "(python에서)")를 모방하기 위한 플래그를 지정하는 기능을 포함합니다. 자세한 내용은 [기대하는 예외 그룹 검증](how-to/assert.md#assert-matching-exception-groups)와 docstring을 참고하세요.
- [#12081](https://github.com/pytest-dev/pytest/issues/12081): 출력을 캡처하면서 `--capture=`로 설정된 다음 핸들러에도 전달하는 [`capteesys`](reference/reference.md#std-fixture-capteesys)를 추가했습니다.
- [#12504](https://github.com/pytest-dev/pytest/issues/12504): 예외 그룹을 예상할 때 [`pytest.mark.xfail()`](reference/reference.md#pytest.mark.xfail "pytest.mark.xfail")이 이제 `raises` 매개변수로 [`pytest.RaisesGroup`](reference/reference.md#pytest.RaisesGroup "pytest.RaisesGroup")을 받습니다. 예를 들어 `check` 매개변수를 활용하고 싶다면 [`pytest.RaisesExc`](reference/reference.md#pytest.RaisesExc "pytest.RaisesExc")를 전달할 수도 있습니다.
- [#12713](https://github.com/pytest-dev/pytest/issues/12713): 상세도 수준과 관계없이 압축된 요약 출력을 강제하는 새 `--force-short-summary` 옵션.

  이를 통해 사용자는 작업 출력의 로그 파일에서 빠르게 참고할 수 있도록 실패의 압축된 요약 출력을 계속 볼 수 있으며, 압축되지 않은 출력이 매우 상세할 때 특히 유용합니다.
- [#12749](https://github.com/pytest-dev/pytest/issues/12749): pytest는 전통적으로 다른 파일에서 임포트되었더라도 테스트 모듈 네임스페이스에 있는 클래스/함수를 수집합니다.

  예를 들면 다음과 같습니다.

  ```python
  # contents of src/domain.py
  class Testament: ...

  # contents of tests/test_testament.py
  from domain import Testament

  def test_testament(): ...
  ```

  이 시나리오에서 기본 옵션을 사용하면 pytest는 `tests/test_testament.py`에서 `Testament` 클래스를 수집합니다. 이 경우 테스트 모듈 네임스페이스에 임포트된 프로덕션 클래스임에도 이름이 `Test`로 시작하기 때문입니다.

  이제 새 [`collect_imported_tests`](reference/reference.md#confval-collect_imported_tests) 구성 옵션을 `false`로 설정하여 이 동작을 막을 수 있으며, 그러면 pytest는 테스트 파일의 클래스/함수를 해당 파일에 정의된 경우에**만** 수집합니다.

  [@FreerGit](https://github.com/sponsors/FreerGit)님 작성
- [#12765](https://github.com/pytest-dev/pytest/issues/12765): 코드 조각 잘라내기를 일으키는 임계값을 이제 [`truncation_limit_lines`](reference/reference.md#confval-truncation_limit_lines)와 [`truncation_limit_chars`](reference/reference.md#confval-truncation_limit_chars)로 설정할 수 있습니다.

  자세한 내용은 [자르기 한도 변경하기](how-to/output.md#truncation-params)를 참고하세요.
- [#13125](https://github.com/pytest-dev/pytest/issues/13125): [`console_output_style`](reference/reference.md#confval-console_output_style)이 이제 각 테스트의 실행 시간을 표시하는 `times`를 지원합니다.
- [#13192](https://github.com/pytest-dev/pytest/issues/13192): `match`에 빈 문자열을 전달하면 어떤 값과도 일치하므로 [`pytest.raises()`](reference/reference.md#pytest.raises "pytest.raises")가 이제 경고를 냅니다. 예외에 메시지가 없는지 확인하려면 `match="^$"`를 사용하세요.
- [#13192](https://github.com/pytest-dev/pytest/issues/13192): 일치가 실패하고 match 매개변수에 `^`와 `$`가 있으며 그 외에는 이스케이프되어 있으면 [`pytest.raises()`](reference/reference.md#pytest.raises "pytest.raises")가 이제 도움이 되는 문자열 diff를 출력합니다.
- [#13192](https://github.com/pytest-dev/pytest/issues/13192): 이제 [`with pytest.raises(check=fn):`](reference/reference.md#pytest.raises "pytest.raises")를 전달할 수 있으며, 여기서 `fn`은 발생한 예외를 받아 불리언을 반환하는 함수입니다. `raises`는 예외가 발생하지 않으면 (평소처럼) 실패하고, 예외가 발생하고 `fn`이 `True`를 반환하면 통과하며(지정된 경우 `match`와 타입 일치도 필요하며 이들을 먼저 검사함), `fn`이 `False`를 반환하면 예외를 전파합니다(이 경우 테스트도 실패할 가능성이 큽니다).
- [#13228](https://github.com/pytest-dev/pytest/issues/13228): [pytest.HIDDEN_PARAM](reference/reference.md#hidden-param)을 이제 [`pytest.param()`](reference/reference.md#pytest.param "pytest.param")의 `id` 또는 [`Metafunc.parametrize`](reference/reference.md#pytest.Metafunc.parametrize "pytest.Metafunc.parametrize")의 `ids`에 사용할 수 있습니다. 이는 테스트 이름에서 매개변수 집합을 숨깁니다.
- [#13253](https://github.com/pytest-dev/pytest/issues/13253): 새 플래그: [–disable-plugin-autoload](how-to/plugins.md#disable-plugin-autoload). 환경 변수 설정이 불편할 때 [`PYTEST_DISABLE_PLUGIN_AUTOLOAD`](reference/reference.md#envvar-PYTEST_DISABLE_PLUGIN_AUTOLOAD)의 대안으로 동작하며, [`addopts`](reference/reference.md#confval-addopts)를 사용해 구성 파일에서 설정할 수 있게 합니다.

### 기존 기능의 개선

- [#10224](https://github.com/pytest-dev/pytest/issues/10224): pytest의 `short` 및 `long` 트레이스백 스타일([Python 트레이스백 출력 변경하기](how-to/output.md#how-to-modifying-python-tb-printing))이 이제 [**PEP 657**](https://peps.python.org/pep-0657/)을 부분적으로 지원하며 트레이스백에 특정 코드 구간을 표시합니다.

  ```pytest
  ================================= FAILURES =================================
  _______________________ test_gets_correct_tracebacks _______________________

  test_tracebacks.py:12: in test_gets_correct_tracebacks
      assert manhattan_distance(p1, p2) == 1
             ^^^^^^^^^^^^^^^^^^^^^^^^^^
  test_tracebacks.py:6: in manhattan_distance
      return abs(point_1.x - point_2.x) + abs(point_1.y - point_2.y)
                             ^^^^^^^^^
  E   AttributeError: 'NoneType' object has no attribute 'x'
  ```

  [@ammaraskar](https://github.com/sponsors/ammaraskar)님 작성
- [#11118](https://github.com/pytest-dev/pytest/issues/11118): [`pythonpath`](reference/reference.md#confval-pythonpath)가 이제 초기화 과정에서 이전보다 일찍 `$PYTHONPATH`를 구성하며, 이는 이제 `-p` 명령줄 옵션으로 로드되는 플러그인에도 영향을 줍니다.

  [@millerdev](https://github.com/sponsors/millerdev)님 작성
- [#11381](https://github.com/pytest-dev/pytest/issues/11381): `parser.addini` 메서드의 `type` 매개변수가 이제 `"int"`와 `"float"` 매개변수를 받아 구성 파일의 구성 값 파싱을 쉽게 합니다.

  예제:

  ```python
  def pytest_addoption(parser):
      parser.addini("int_value", type="int", default=2, help="my int value")
      parser.addini("float_value", type="float", default=4.2, help="my float value")
  ```

  `pytest.ini` 파일:

  ```ini
  [pytest]
  int_value = 3
  float_value = 5.4
  ```
- [#11525](https://github.com/pytest-dev/pytest/issues/11525): 픽스처가 이제 출력에서 이전처럼 일반 함수가 아니라 “fixture object”로 명확하게 표현되어, 같은 모듈에 선언되었지만 테스트 함수에서 요청하지 않은 픽스처를 참조하는 것 같은 실수를 초보자가 쉽게 잡을 수 있습니다.

  [@the-compiler](https://github.com/sponsors/the-compiler)님과 [@glyphack](https://github.com/sponsors/glyphack)님 작성
- [#12426](https://github.com/pytest-dev/pytest/issues/12426): 픽스처를 지정하지 않고 [pytest.mark.usefixtures](reference/reference.md#pytest-mark-usefixtures-ref)를 사용하면 이제 경고를 냅니다. 이전에는 빈 usefixtures 마커가 조용히 무시되었습니다.
- [#12707](https://github.com/pytest-dev/pytest/issues/12707): Python 3.13 이상에서 Pdb에 진입했을 때 예외 체인을 탐색할 수 있습니다.
- [#12736](https://github.com/pytest-dev/pytest/issues/12736): pytest가 생성하는 junit-xml의 루트 태그 `testsuites`에 고정 값 `"pytest tests"`를 가진 새 어트리뷰트 `name`을 추가했습니다.

  이 어트리뷰트는 많은 junit-xml 사양의 일부이며, pytest 구현의 기반이 되는 `junit-10.xsd` 사양의 일부이기도 합니다.
- [#12943](https://github.com/pytest-dev/pytest/issues/12943): 테스트가 예외 하나만 있는 exceptiongroup으로 실패하면 이제 그 안에 담긴 예외가 짧은 테스트 요약 정보에 표시됩니다.
- [#12958](https://github.com/pytest-dev/pytest/issues/12958): [처리 불가 예외](how-to/failures.md#unraisable)에 관한 여러 개선 사항:

  - 가능한 한 많은 처리 불가 예외를 수집하도록 unraisable 훅을 최대한 일찍 설정하고 최대한 늦게 해제합니다.
  - 남아 있는 예외를 수집하기 위해 unraisable 훅을 해제하기 직전에 가비지 컬렉터를 호출합니다.
  - 테스트 단계마다 여러 처리 불가 예외를 수집합니다.
  - (사용할 수 있으면) [`tracemalloc`](../python/library/tracemalloc.md#module-tracemalloc "(python에서)") 할당 트레이스백을 보고합니다.
  - 테스트 실패에서 [`StopIteration`](../python/builtins/exceptions.md#StopIteration "(python에서)")을 처리할 수 있도록 제너레이터 기반 훅 사용을 피합니다.
  - [`pytest.PytestUnraisableExceptionWarning`](reference/reference.md#pytest.PytestUnraisableExceptionWarning "pytest.PytestUnraisableExceptionWarning") 예외가 발생하면 처리 불가 예외를 그 원인으로 보고합니다.
  - unraisable 훅에서 처리 불가 객체의 `repr`을 계산하여 가능한 경우 최신 정보를 얻고, 객체 부활에도 도움이 되게 합니다.
- [#13010](https://github.com/pytest-dev/pytest/issues/13010): [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx")가 이제 숫자와 숫자가 아닌 것이 섞인 컬렉션을 비교할 수 있습니다.
- [#13016](https://github.com/pytest-dev/pytest/issues/13016): [스레드 예외](how-to/failures.md#unraisable)에 관한 여러 개선 사항:

  - 스레드에서 처리되지 않은 예외를 가능한 한 많이 수집하도록 excepthook을 최대한 일찍 설정하고 최대한 늦게 해제합니다.
  - 테스트 단계마다 여러 스레드 예외를 수집합니다.
  - (사용할 수 있으면) [`tracemalloc`](../python/library/tracemalloc.md#module-tracemalloc "(python에서)") 할당 트레이스백을 보고합니다.
  - 테스트 실패에서 [`StopIteration`](../python/builtins/exceptions.md#StopIteration "(python에서)")을 처리할 수 있도록 제너레이터 기반 훅 사용을 피합니다.
  - [`pytest.PytestUnhandledThreadExceptionWarning`](reference/reference.md#pytest.PytestUnhandledThreadExceptionWarning "pytest.PytestUnhandledThreadExceptionWarning") 예외가 발생하면 스레드 예외를 그 원인으로 보고합니다.
  - excepthook에서 스레드 객체의 `name`을 추출하여 스레드 부활(resurrection)에 도움이 되게 합니다.
- [#13031](https://github.com/pytest-dev/pytest/issues/13031): `pytest.mark.parametrize([], ids=idfunc)`처럼 빈 매개변수 집합이 더 이상 내부 객체로 `idfunc`를 호출하지 않습니다.
- [#13115](https://github.com/pytest-dev/pytest/issues/13115): [`ExceptionInfo`](reference/reference.md#pytest.ExceptionInfo "pytest.ExceptionInfo")의 완전한 타이핑을 유지하기 위해 `pytest.raises`에 `ExceptionGroup[Exception]`과 `BaseExceptionGroup[BaseException]`을 제공할 수 있습니다:

  ```python
  with pytest.raises(ExceptionGroup[Exception]) as exc_info:
      some_function()
  ```

  다른 예외 타입으로 매개변수화하는 것은 여전히 오류입니다. 하위 예외의 타입은 검사하지 않으므로, 검사하는 것처럼 보일 수 있는 코드를 허용하지 않습니다.
- [#13122](https://github.com/pytest-dev/pytest/issues/13122): `--stepwise` 모드에 여러 개선이 이루어졌습니다:

  - 나중에 플래그 없이 pytest를 실행하더라도 마지막으로 실패한 테스트를 더 이상 잊지 않습니다.

    이를 통해 다음과 같은 워크플로가 가능합니다:

    1. `--stepwise`로 pytest를 실행하면 pytest가 첫 번째 실패 테스트에서 멈춥니다.
    2. 수정될 때까지 (예를 들어 IDE에서) `--stepwise` 플래그 없이 코드를 반복적으로 업데이트하고 테스트를 단독으로 실행합니다.
    3. `--stepwise`로 pytest를 다시 실행하면 pytest가 이전에 실패한 테스트부터 계속하며, 통과하면 다음 테스트로 진행합니다.

    이전에는 3단계에서 pytest가 이전에 실패한 테스트를 잊고 처음부터 시작했습니다.

    다만 `--stepwise` 모드를 오랜 시간 간격을 두고 사용하면 상태가 오래되어 이 변경이 문제를 일으킬 수 있으므로, 테스트 스위트가 바뀌면 내부 상태가 자동으로 재설정됩니다(현재는 테스트 수만 고려하며, 앞으로 변경/개선할 수 있습니다).
  - 사용자가 stepwise 상태를 명시적으로 재설정하고 워크플로를 처음부터 다시 시작할 수 있게 하는 새 `--stepwise-reset`/`--sw-reset` 플래그.
- [#13308](https://github.com/pytest-dev/pytest/issues/13308): Python 3.14 공식 지원을 추가했습니다.
- [#13380](https://github.com/pytest-dev/pytest/issues/13380): pytest 내부를 제외하도록 [`ExceptionGroup`](../python/builtins/exceptions.md#ExceptionGroup "(python에서)") 트레이스백 필터링을 수정했습니다.
- [#13415](https://github.com/pytest-dev/pytest/issues/13415): BibTex 예제의 저자 메타데이터가 이제 이름 뒤에 성이 오도록 올바르게 서식화됩니다. BibLaTex 예제를 추가했습니다. BibTex와 BibLaTex 예제는 이제 인용 대상이 소프트웨어임을 명확히 나타냅니다.

  [@willynilly](https://github.com/sponsors/willynilly)님 작성
- [#13420](https://github.com/pytest-dev/pytest/issues/13420): `FSCollector`에서 사용하는 경로 해석을 최적화하여 테스트 수집 성능을 개선했습니다.
- [#13457](https://github.com/pytest-dev/pytest/issues/13457): 중복 매개변수화에 관한 오류 메시지가 더 이상 내부 스택 트레이스를 표시하지 않습니다.
- [#4112](https://github.com/pytest-dev/pytest/issues/4112): [`pytest.param()`](reference/reference.md#pytest.param "pytest.param")에 [pytest.mark.usefixtures](reference/reference.md#pytest-mark-usefixtures-ref)를 사용하면 이제 조용히 아무 일도 하지 않는 대신 오류가 발생합니다.
- [#5473](https://github.com/pytest-dev/pytest/issues/5473): [`pytest.main()`](reference/reference.md#pytest.main "pytest.main")을 호출하기 전에 표준 Python 경고 필터로 필터링할 수 있도록 단언 재작성 경고 메시지의 `:`을 `;`으로 바꿨습니다.
- **[#6985](https://github.com/pytest-dev/pytest/issues/6985): 0.001에서 1000 사이의 값 범위와 허용 오차의 가독성을 높이도록 [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx")를 개선했습니다.**
    - `repr` 메서드가 이제 해당 범위의 값에 대해 더 명확한 출력을 제공하여 결과를 해석하기 쉽습니다.
    - 이전에는 이러한 값 범위와 허용 오차의 출력이 과학적 표기법으로 표시되었습니다(예: `42 ± 1.0e+00`). 업데이트된 메서드는 이제 더 나은 가독성을 위해 허용 오차를 십진수로 표시합니다(예: `42 ± 1`).

      예제:

      **이전 출력:**

      ```console
      >>> pytest.approx(42, abs=1)
      42 ± 1.0e+00
      ```

      **현재 출력:**

      ```console
      >>> pytest.approx(42, abs=1)
      42 ± 1
      ```

    [@fazeelghafoor](https://github.com/sponsors/fazeelghafoor)님 작성
- [#7683](https://github.com/pytest-dev/pytest/issues/7683): 이전에 선택 사항이던 `pygments` 의존성이 이제 필수이며, 그 결과 (CLI 옵션 `--code-highlight=no`로 비활성화하지 않는 한) 출력의 소스가 항상 강조 표시됩니다.

### 버그 수정

- [#10404](https://github.com/pytest-dev/pytest/issues/10404): 구성/cli의 filterwarnings를 가능한 한 빨리 적용하고 가능한 한 늦게 되돌려, 오류로 처리되는 경고가 pytest 실행 전체에 걸쳐 그리고 unraisable 및 threadexcept 훅이 제거되기 전까지 수집되게 합니다.

  이를 통해 매우 늦은 경고와 unraisable/threadexcept 예외가 테스트 스위트를 실패시킬 수 있습니다.

  또한 더 쉽게 필터링할 수 있도록 lsof 플러그인이 내는 경고를 PytestWarning에서 새 경고 PytestFDWarning으로 변경합니다.
- [#11067](https://github.com/pytest-dev/pytest/issues/11067): 테스트가 [pytest.mark.xfail](reference/reference.md#pytest-mark-xfail-ref)로 xfail되었든 [`pytest.fail()`](reference/reference.md#pytest.fail "pytest.fail")로 xfail되었든 이제 테스트 보고가 일관됩니다.

  이전에는 마커를 통해 *xfail*된 테스트의 메시지에는 `"reason: "` 문자열이 접두사로 붙었지만, 함수를 통해 *xfail*된 테스트에는 붙지 않았습니다. 이 접두사를 제거했습니다.
- [#12008](https://github.com/pytest-dev/pytest/issues/12008): [#11220](https://github.com/pytest-dev/pytest/pull/11220)에서 직접 매개변수에 인덱스를 할당하는 방식을 변경하면서 의도하지 않은 재정렬 변경이 도입되었습니다. 더 구체적으로, 그 변경 전에는 metafunc의 callspec에 대한 직접 매개변수의 인덱스가 모든 매개변수화가 이루어진 뒤에 할당되었습니다. 이제 그 변경을 되돌렸습니다.
- [#12863](https://github.com/pytest-dev/pytest/issues/12863): `@staticmethod`나 `@classmethod` 위에 배치했을 때 [pytest.mark.parametrize](reference/reference.md#pytest-mark-parametrize-ref)를 포함한 마커의 적용을 수정했습니다.
- [#12929](https://github.com/pytest-dev/pytest/issues/12929): 테스트 케이스, 설정, 해체에서 발생한 StopIteration을 올바르게 처리합니다.
- [#12938](https://github.com/pytest-dev/pytest/issues/12938): `-vv`를 사용하면 `--durations-min` 인수가 적용되지 않던 문제를 수정했습니다.
- [#12946](https://github.com/pytest-dev/pytest/issues/12946): pytest가 감싸는 [`pdb`](../python/library/pdb.md#module-pdb "(python에서)") 명령의 도움말이 빠져 있던 문제를 수정했습니다. [@adamchainz](https://github.com/sponsors/adamchainz)님 작성.
- [#12981](https://github.com/pytest-dev/pytest/issues/12981): [`pytest.Config.add_cleanup()`](reference/reference.md#pytest.Config.add_cleanup "pytest.Config.add_cleanup") 콜백의 예외가 이후의 정리를 막지 않게 했습니다.
- [#13047](https://github.com/pytest-dev/pytest/issues/13047): `bool`과 `numpy.bool_` 타입 간 동등성 검사에 대한 [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx")의 처리를 복원했습니다.

  버전 `8.3.4`와 `8.3.5`에서 실수로 변경되어 [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx")를 사용한 `bool`과 `numpy.bool_`의 비교가 더 이상 일치하지 않았습니다:

  ```pycon
  >>> import numpy as np
  >>> from pytest import approx
  >>> [np.True_, np.True_] == pytest.approx([True, True])
  False
  ```

  이제 이 문제가 수정되었습니다:

  ```pycon
  >>> [np.True_, np.True_] == pytest.approx([True, True])
  True
  ```
- [#13119](https://github.com/pytest-dev/pytest/issues/13119): 명확한 오류 메시지를 제공하여 경고 필터의 잘못된 정규식 패턴 처리를 개선했습니다.
- [#13175](https://github.com/pytest-dev/pytest/issues/13175): 두 문자열을 비교할 때도 이제 diff가 올바르게 강조 표시됩니다.
- [#13248](https://github.com/pytest-dev/pytest/issues/13248): `indirect=True`와 함께 [`Metafunc.parametrize`](reference/reference.md#pytest.Metafunc.parametrize "pytest.Metafunc.parametrize")에 `scope`를 전달하면 다른 픽스처가 매개변수화된 픽스처에 의존할 수 없게 되던 문제를 수정했습니다.
- [#13291](https://github.com/pytest-dev/pytest/issues/13291): `attrs>=25.2`를 사용할 때 단언 실패 메시지에서 `attrs` 객체의 `repr`을 수정했습니다.
- [#13312](https://github.com/pytest-dev/pytest/issues/13312): 상위 범위 매개변수가 포함된 테스트를 수집하는 동안 PyPy에서 발생할 수 있던 `KeyError` 크래시를 수정했습니다.
- [#13345](https://github.com/pytest-dev/pytest/issues/13345): [`pytest.TestReport.when`](reference/reference.md#pytest.TestReport.when "pytest.TestReport.when")과 [`pytest.TestReport.location`](reference/reference.md#pytest.TestReport.location "pytest.TestReport.location")의 타입 힌트를 수정했습니다.
- [#13377](https://github.com/pytest-dev/pytest/issues/13377): 위치 전용 매개변수 문법을 사용하는 테스트 메서드의 처리를 수정했습니다.

  이제 `self`를 위치 전용으로, 그리고/또는 픽스처 매개변수를 키워드 전용으로 형식적으로 정의하는 메서드를 지원합니다. 예:

  ```python
  class TestClass:

      def test_method(self, /, *, fixture): ...
  ```

  이전에는 이것이 pytest에서 내부 오류를 일으켰습니다.
- [#13384](https://github.com/pytest-dev/pytest/issues/13384): pytest가 음수 소요 시간을 보고할 수 있던 문제를 수정했습니다.
- [#13420](https://github.com/pytest-dev/pytest/issues/13420): `nodes._check_initialpaths_for_relpath`에 `lru_cache`를 추가했습니다.
- [#9037](https://github.com/pytest-dev/pytest/issues/9037): 매개변수화된 테스트의 ID를 이스케이프할 때 [`disable_test_id_escaping_and_forfeit_all_rights_to_community_support`](reference/reference.md#confval-disable_test_id_escaping_and_forfeit_all_rights_to_community_support)를 따릅니다.

### 문서 개선

- [#12535](https://github.com/pytest-dev/pytest/issues/12535): ``` 이 예제`<https://docs.pytest.org/en/latest/example/simple.html#making-test-result-information-available-in-fixtures>는 각 분기가 실제로 하는 일을 정확히 반영하지 않는 ``print` ``` 문을 보여 주었습니다. 이 수정으로 예제가 더 정확해졌습니다.
- [#13218](https://github.com/pytest-dev/pytest/issues/13218): [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx")가 불리언을 숫자 0이나 1과 같지 않은 것으로 간주한다는 점을 문서에 명시했습니다.
- [#13221](https://github.com/pytest-dev/pytest/issues/13221): `--help` 출력에서 CLI 옵션의 그룹화를 개선했습니다.
- [#6649](https://github.com/pytest-dev/pytest/issues/6649): [API 레퍼런스](reference/reference.md#api-reference) 문서 페이지에 [`TerminalReporter`](reference/reference.md#pytest.TerminalReporter "pytest.TerminalReporter")를 추가했습니다.
- [#8612](https://github.com/pytest-dev/pytest/issues/8612): 문서에 추상 테스트 클래스를 처리하는 레시피를 추가합니다.

  서브클래스마다 `__test__` 어트리뷰트를 수동으로 설정하지 않고 믹스인 클래스를 사용해 추상 테스트 클래스를 처리하는 방법을 보여 주는 새 예제를 문서에 추가했습니다. 이를 통해 추상 테스트 클래스의 서브클래스가 pytest에 의해 자동으로 수집되도록 보장합니다.

### 패키징 업데이트 및 다운스트림을 위한 참고 사항

- [#13317](https://github.com/pytest-dev/pytest/issues/13317): `colorama`, `iniconfig`, `packaging`의 허용 최소 버전을 지정하고, `python_version<'3.11'`에 대한 `exceptiongroup`의 허용 최소 버전을 릴리스 후보에서 정식 릴리스로 올렸습니다.

### 기여자를 위한 변경 사항

- [#12017](https://github.com/pytest-dev/pytest/issues/12017): 여러 내부 개선:

  - 일부 테스트의 서식화를 f-문자열로 마이그레이션.
  - JUnitXML 테스트에서 타입 안전한 구문 사용.
  - `` MockTiming``을 `_pytest.timing`으로 이동.

  [@RonnyPfannschmidt](https://github.com/sponsors/RonnyPfannschmidt)님 작성
- [#12647](https://github.com/pytest-dev/pytest/issues/12647): `hypothesis` pytest 플러그인과 함께 테스트 스위트를 실행할 때의 문제를 수정했습니다.

### 기타 내부 변경 사항

- [#6649](https://github.com/pytest-dev/pytest/issues/6649): [`pytest_terminal_summary`](reference/reference.md#std-hook-pytest_terminal_summary) 훅 시그니처의 일부이므로 [`TerminalReporter`](reference/reference.md#pytest.TerminalReporter "pytest.TerminalReporter")를 공개 pytest API에 추가했습니다.

## pytest 8.3.5 (2025-03-02)

### 버그 수정

- [#11777](https://github.com/pytest-dev/pytest/issues/11777): `-vv` 상세도에서도 시퀀스가 여전히 단축되던 문제를 수정했습니다.
- [#12888](https://github.com/pytest-dev/pytest/issues/12888): macOS나 `python-build-standalone` 프로젝트의 uv 관리 Python 바이너리처럼 Python 3.13 이상과 `libedit` 빌드의 Python을 사용할 때 입력이 깨지던 문제를 수정했습니다. 예를 들어 `Pdb`를 사용할 때 프롬프트가 깨지거나, 캡처를 일시 중단하고 `input()`을 직접 사용할 때 빈 입력이 나타날 수 있었습니다.
- [#13026](https://github.com/pytest-dev/pytest/issues/13026): 최상위 디렉터리의 이름이 표준 라이브러리의 다른 모듈과 같을 때 `--import-mode=importlib`를 사용하면 발생하던 [`AttributeError`](../python/builtins/exceptions.md#AttributeError "(python에서)") 크래시를 수정했습니다.
- [#13053](https://github.com/pytest-dev/pytest/issues/13053): `--import-mode=importlib`를 사용할 때 같은 이름의 py 파일을 포함하는 디렉터리가 `ImportError`를 일으키던 pytest 8.3.4의 회귀를 수정했습니다.
- [#13083](https://github.com/pytest-dev/pytest/issues/13083): 수집 중에 수집된 디렉터리 중 하나가 제거되면 pytest가 크래시할 수 있던 문제를 수정했습니다.

### 문서 개선

- [#12842](https://github.com/pytest-dev/pytest/issues/12842): pytest에서 타입을 사용하는 방법에 관한 전용 페이지를 추가했습니다.

  자세한 사용법은 [pytest의 타입 표기](explanation/types.md#types)를 참고하세요.

### 기여자를 위한 변경 사항

- [#13112](https://github.com/pytest-dev/pytest/issues/13112): Pygments >= 2.19.0에서 `test_terminal.py`의 자체 테스트 실패를 수정했습니다.
- [#13256](https://github.com/pytest-dev/pytest/issues/13256): Sphinx 문서를 빌드할 때 2024년에 릴리스된 Towncrier 버전에 대한 지원을 다시 활성화했습니다. [@webknjaz](https://github.com/sponsors/webknjaz)님 작성.

## pytest 8.3.4 (2024-12-01)

### 버그 수정

- [#12592](https://github.com/pytest-dev/pytest/issues/12592): 디렉터리가 같은 이름의 하위 디렉터리를 포함하는 디렉터리 구조에서 `--import-mode=importlib`를 사용할 때의 [`KeyError`](../python/builtins/exceptions.md#KeyError "(python에서)") 크래시를 수정했습니다.
- [#12818](https://github.com/pytest-dev/pytest/issues/12818): 단언 재작성이 이제 원래 명령의 소스 범위를 보존하여 [executing](https://github.com/alexmojaki/executing)처럼 `AST`를 다루는 도구와 잘 어울려 동작합니다.
- [#12849](https://github.com/pytest-dev/pytest/issues/12849): 이제 `pytrace=False`를 사용한 [`pytest.fail()`](reference/reference.md#pytest.fail "pytest.fail")에서 색상 출력용 ANSI 이스케이프 코드를 올바르게 처리합니다.
- [#9353](https://github.com/pytest-dev/pytest/issues/9353): 불리언이 주어지면 [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx")가 이제 엄격한 동등성을 사용합니다.

### 문서 개선

- [#10558](https://github.com/pytest-dev/pytest/issues/10558): [`pytest.Config.getoption()`](reference/reference.md#pytest.Config.getoption "pytest.Config.getoption")의 모호한 docstring을 수정합니다.
- [#10829](https://github.com/pytest-dev/pytest/issues/10829): `--basetemp` 옵션의 현재 처리 방식과 보존 기능이 없다는 점에 관한 문서를 개선합니다([임시 디렉터리 위치와 보존](how-to/tmp_path.md#temporary-directory-location-and-retention)).
- [#12866](https://github.com/pytest-dev/pytest/issues/12866): [`recwarn`](reference/reference.md#std-fixture-recwarn) 픽스처에 관한 상호 참조를 개선했습니다.
- [#12966](https://github.com/pytest-dev/pytest/issues/12966): 여러 [@pytest.mark.filterwarnings](reference/reference.md#pytest-mark-filterwarnings-ref) 마크를 사용할 때의 필터 우선순위/순서에 관한 [@pytest.mark.filterwarnings](how-to/capture-warnings.md#filterwarnings) 문서를 명확히 합니다.

### 기여자를 위한 변경 사항

- [#12497](https://github.com/pytest-dev/pytest/issues/12497): Python 3.13에서 실패하던 pdb 관련 테스트 두 개를 수정했습니다.

## pytest 8.3.3 (2024-09-09)

### 버그 수정

- [#12446](https://github.com/pytest-dev/pytest/issues/12446): 픽스처 발견 중에 `@property`(및 기타 인스턴스 디스크립터)를 호출하지 않게 합니다. [@asottile](https://github.com/sponsors/asottile)님 작성
- [#12659](https://github.com/pytest-dev/pytest/issues/12659): pytest>=8.1에서 매개변수 `--import-mode=importlib`를 사용할 때 단언 실패 차이가 표시되지 않던 문제를 수정했습니다.
- [#12667](https://github.com/pytest-dev/pytest/issues/12667): `ExceptionInfo.errisinstance`의 타입 변경으로 `mypy`가 실패하던 회귀를 수정했습니다.
- [#12744](https://github.com/pytest-dev/pytest/issues/12744): Python 3.9 이하와의 타이핑 호환성을 수정했습니다. `typing.Self`를 `typing_extensions.Self`로 대체했습니다. [@Avasam](https://github.com/sponsors/Avasam)님 작성
- [#12745](https://github.com/pytest-dev/pytest/issues/12745): Windows에서 nodeid 경로의 백슬래시가 잘못 변환되던 문제를 수정하여 환경 전반에서 일관된 경로 처리를 보장합니다.
- [#6682](https://github.com/pytest-dev/pytest/issues/6682): 실패한 단언문의 “msg” 부분(`assert condition, msg`에서처럼)을 출력할 때 상세도 수준이 존중되지 않던 버그를 수정했습니다.
- [#9422](https://github.com/pytest-dev/pytest/issues/9422): `-p no:terminal`로 터미널 플러그인을 비활성화하면 `verbose` 옵션이 없어 크래시가 발생하던 버그를 수정합니다.

  [@GTowers1](https://github.com/sponsors/GTowers1)님 작성

### 문서 개선

- [#12663](https://github.com/pytest-dev/pytest/issues/12663): 항목이 선택 해제될 때 `pytest_collection_modifyitems` 훅 구현에서 `pytest_deselected` 훅을 호출해야 한다는 점을 명확히 합니다.
- [#12678](https://github.com/pytest-dev/pytest/issues/12678): 문서의 `tmp_path_retention_policy` 예제에서 잘못된 따옴표를 제거합니다.

### 기타 내부 변경 사항

- [#12769](https://github.com/pytest-dev/pytest/issues/12769): codespell이 발견한 오타를 수정하고 pre-commit 훅에 codespell을 추가합니다.

## pytest 8.3.2 (2024-07-24)

### 버그 수정

- [#12652](https://github.com/pytest-dev/pytest/issues/12652): `conda` 환경이 더 이상 자동으로 감지되지 않던 회귀를 해결합니다.

  [@RonnyPfannschmidt](https://github.com/sponsors/RonnyPfannschmidt)님 작성

## pytest 8.3.1 (2024-07-20)

8.3.0 릴리스는 해당 릴리스의 변경 사항과 문서를 포함하지 못했습니다. 이 패치 릴리스는 이를 바로잡습니다. 다른 변경은 없습니다.

## pytest 8.3.0 (2024-07-20)

### 새 기능

- [#12231](https://github.com/pytest-dev/pytest/issues/12231): XFAIL 결과의 트레이스백 출력을 켜는 `--xfail-tb` 플래그를 추가했습니다.

  - `--xfail-tb` 플래그가 주어지지 않으면 XFAIL 결과의 트레이스백은 표시되지 않습니다.
  - XFAIL의 트레이스백 스타일은 `--tb`로 설정하며, `auto|long|short|line|native|no`일 수 있습니다.
  - 참고: `--xfail-tb`를 설정하더라도 `--tb=no`이면 트레이스백이 보이지 않습니다.

  약간의 경위:

  pytest 8.0에서는 `-rx`나 `-ra`가 xfail의 요약 보고를 켤 뿐만 아니라 xfail 결과의 트레이스백도 보고했습니다. 이는 xfail을 활용하지만 모든 xfail 트레이스백을 보고 싶지는 않은 일부 프로젝트에 문제를 일으켰습니다.

  이 변경은 xfail 트레이스백을 `-rx`에서 분리하며, 이제 `--xfail-tb`로 xfail 트레이스백을 켭니다. 이로써 기본 `-rx`/ `-ra` 동작은 xfail 트레이스백에 관해 8.0 이전과 동일합니다. 이는 동작 변경이지만 기본 동작을 8.0.0 이전으로 되돌리며, 최종적으로 이쪽이 더 나은 방향이라고 판단했습니다.

  [@okken](https://github.com/sponsors/okken)님 작성
- [#12281](https://github.com/pytest-dev/pytest/issues/12281): 마커 표현식에서 키워드 일치 지원을 추가했습니다.

  이제 마커 키워드 인수로 테스트를 선택할 수 있습니다. 지원되는 값은 [`int`](../python/builtins/functions.md#int "(python에서)"), (이스케이프되지 않은) [`str`](../python/builtins/stdtypes.md#str "(python에서)"), [`bool`](../python/builtins/functions.md#bool "(python에서)"), [`None`](../python/builtins/constants.md#None "(python에서)")입니다.

  자세한 내용은 [마커 예제](example/markers.md#marker-keyword-expression-example)를 참고하세요.

  [@lovetheguitar](https://github.com/sponsors/lovetheguitar)님 작성
- [#12567](https://github.com/pytest-dev/pytest/issues/12567): `--no-fold-skipped` 명령줄 옵션을 추가했습니다.

  이 옵션을 설정하면 짧은 요약에서 건너뛴 테스트를 더 이상 사유별로 묶지 않고, 다른 상태와 같은 방식으로 모든 테스트를 nodeid와 함께 개별적으로 출력합니다.

  [@pbrezina](https://github.com/sponsors/pbrezina)님 작성

### 기존 기능의 개선

- [#12469](https://github.com/pytest-dev/pytest/issues/12469): 콘솔 출력이 이제 “third-party plugins”라는 용어를 사용하여, 이전에 자리 잡았지만 혼란스럽고 오래된 setuptools 언급을 대체합니다. [@webknjaz](https://github.com/sponsors/webknjaz)님 작성.
- [#12544](https://github.com/pytest-dev/pytest/issues/12544), [#12545](https://github.com/pytest-dev/pytest/issues/12545): `pyvenv.cfg` 파일을 확인하도록 Python 가상 환경 감지를 개선하여 다양한 플랫폼에서 안정적인 감지를 보장합니다. [@zachsnickers](https://github.com/sponsors/zachsnickers)님 작성.
- [#2871](https://github.com/pytest-dev/pytest/issues/2871): `-vvv`로 실행할 때 출력에서 함수의 인수를 잘라내지 않습니다.
- [#389](https://github.com/pytest-dev/pytest/issues/389): 바운드 메서드에 대한 단언 내성 정보의 가독성을 높였습니다. [@farbodahm](https://github.com/sponsors/farbodahm)님, [@webknjaz](https://github.com/sponsors/webknjaz)님, [@obestwalter](https://github.com/sponsors/obestwalter)님, [@flub](https://github.com/sponsors/flub)님, [@glyphack](https://github.com/sponsors/glyphack)님 작성.

  이전에는 다음과 같았습니다:

  ```console
  =================================== FAILURES ===================================
  _____________________________________ test _____________________________________

      def test():
  >       assert Help().fun() == 2
  E       assert 1 == 2
  E        +  where 1 = <bound method Help.fun of <example.Help instance at 0x256a830>>()
  E        +    where <bound method Help.fun of <example.Help instance at 0x256a830>> = <example.Help instance at 0x256a830>.fun
  E        +      where <example.Help instance at 0x256a830> = Help()

  example.py:7: AssertionError
  =========================== 1 failed in 0.03 seconds ===========================
  ```

  이제는 다음과 같습니다:

  ```console
  =================================== FAILURES ===================================
  _____________________________________ test _____________________________________

      def test():
  >       assert Help().fun() == 2
  E       assert 1 == 2
  E        +  where 1 = fun()
  E        +    where fun = <test_local.Help object at 0x1074be230>.fun
  E        +      where <test_local.Help object at 0x1074be230> = Help()

  test_local.py:13: AssertionError
  =========================== 1 failed in 0.03 seconds ===========================
  ```
- [#7662](https://github.com/pytest-dev/pytest/issues/7662): JUnit XML 보고서의 testsuite 타임스탬프에 시간대 정보를 추가했습니다.

### 버그 수정

- [#11706](https://github.com/pytest-dev/pytest/issues/11706): `--maxfail`이나 `--stepwise`를 사용할 때 상위 범위 픽스처의 해체 오류 보고를 수정했습니다.

  원래 pytest 8.0.0에서 추가되었으나 pytest-xdist의 회귀 때문에 8.0.2에서 되돌려졌습니다. 이 회귀는 pytest-xdist 3.6.1에서 수정되었습니다.
- [#11797](https://github.com/pytest-dev/pytest/issues/11797): [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx")가 이제 [`Sequence`](../python/library/collections.abc.md#collections.abc.Sequence "(python에서)")와 유사한 객체를 올바르게 처리합니다.
- [#12204](https://github.com/pytest-dev/pytest/issues/12204), [#12264](https://github.com/pytest-dev/pytest/issues/12264): 예외를 발생시킨 공유 상위 범위 픽스처 때문에 여러 테스트가 실패할 때 트레이스백이 점점 길어지던 pytest 8.0의 회귀를 수정했습니다. [@bluetech](https://github.com/sponsors/bluetech)님 작성.

  또한 설정 중 예외를 발생시키는 수집기에 대한 pytest 5.4의 비슷한 회귀를 수정했습니다.

  이 수정에는 일부 플러그인에 영향을 줄 수 있는 내부 변경이 필요했습니다:

  - `FixtureDef.cached_result[2]`는 이제 `exc` 대신 튜플 `(exc, tb)`입니다.
  - `SetupState.stack` 실패는 이제 `exc` 대신 튜플 `(exc, tb)`입니다.
- [#12275](https://github.com/pytest-dev/pytest/issues/12275): 추상 `unittest.TestCase` 서브클래스를 포함해 [`추상`](../python/library/abc.md#module-abc "(python에서)") 클래스를 만났을 때의 수집 오류를 수정했습니다.
- [#12328](https://github.com/pytest-dev/pytest/issues/12328): 일부 경우에 패키지 범위로 매개변수화된 항목이 설정/해체를 최소화하도록 올바르게 재정렬되지 않던 pytest 8.0.0의 회귀를 수정했습니다.
- [#12424](https://github.com/pytest-dev/pytest/issues/12424): pytest-rerunfailures 같은 플러그인을 사용해 unittest 테스트를 다시 실행할 때 `assert testcase is not None` 단언 실패로 크래시하던 문제를 수정했습니다. 8.2.2에서 발생한 회귀입니다.
- [#12472](https://github.com/pytest-dev/pytest/issues/12472): [`pytest_report_teststatus`](reference/reference.md#std-hook-pytest_report_teststatus) 훅에서 사용자 정의 테스트 상태와 함께 범주 `"error"`나 `"failed"`를 반환할 때의 크래시를 수정했습니다. [@pbrezina](https://github.com/sponsors/pbrezina)님 작성.
- [#12505](https://github.com/pytest-dev/pytest/issues/12505): 명확한 오류 메시지를 제공하여 [`pytest.raises(match=r'...')`](reference/reference.md#pytest.raises "pytest.raises")의 잘못된 정규식 패턴 처리를 개선했습니다.
- [#12580](https://github.com/pytest-dev/pytest/issues/12580): Windows에서 캐시 클래스를 사용하고 캐시 디렉터리가 동시에 생성될 때의 크래시를 수정했습니다.
- [#6962](https://github.com/pytest-dev/pytest/issues/6962): 이제 매개변수화 매개변수를 `is` 대신 `==`를 사용해 비교합니다(매개변수가 `==`를 지원하지 않으면 여전히 `is`를 폴백으로 사용합니다). 이는 `id`는 다르지만 비교하면 같은 리스트 같은 매개변수를 사용할 때 픽스처가 캐시되지 않고 다시 계산되던 문제를 수정합니다.
- [#7166](https://github.com/pytest-dev/pytest/issues/7166): pytest-xdist `-n`으로 실행할 때 진행률(화면 가장자리의 `[ 87%]`)이 때때로 올바르게 정렬되지 않던 문제를 수정했습니다.

### 문서 개선

- [#12153](https://github.com/pytest-dev/pytest/issues/12153): 코드가 pytest 실행 안에서 동작 중인지 감지하기 위해 [`PYTEST_VERSION`](reference/reference.md#envvar-PYTEST_VERSION)을 사용하는 방법을 문서화했습니다.
- [#12469](https://github.com/pytest-dev/pytest/issues/12469): 문서에서 외부 플러그인을 언급할 때 이제 setuptools 엔트리 포인트를 언급하지 않습니다. 오늘날 이 개념은 훨씬 더 일반적이기 때문입니다. 대신 “외부”, “설치된”, “서드파티” 플러그인(또는 패키지)이라는 용어가 이를 대체합니다.

  [@webknjaz](https://github.com/sponsors/webknjaz)님 작성
- [#12577](https://github.com/pytest-dev/pytest/issues/12577): `CI`와 `BUILD_NUMBER` 환경 변수의 역할을 참조 문서에 설명했습니다. 이제 `pytest -h`를 실행할 때도 나타납니다. [@MarcBresson](https://github.com/sponsors/MarcBresson)님 작성.

### 기여자를 위한 변경 사항

- [#12467](https://github.com/pytest-dev/pytest/issues/12467): `annotations` future 임포트를 사용해 모든 내부 타입 어노테이션을 python3.10 이상 스타일로 마이그레이션했습니다.

  [@RonnyPfannschmidt](https://github.com/sponsors/RonnyPfannschmidt)님 작성
- [#11771](https://github.com/pytest-dev/pytest/issues/11771), [#12557](https://github.com/pytest-dev/pytest/issues/12557): PyPy 런타임 버전을 3.8에서 3.9로 업데이트했습니다. 3.8은 가비지 컬렉터에 불안정한 버그를 도입했는데, 3.8이 EoL이므로 그곳에서 수정될 것으로 기대할 수 없었습니다.

  [@x612skm](https://github.com/sponsors/x612skm)님 작성
- [#12493](https://github.com/pytest-dev/pytest/issues/12493): 변경 이력 초안 미리보기 통합을 서드파티 확장 `sphinxcontib-towncrier`를 사용하도록 리팩터링했습니다. 이전의 저장소 내 스크립트는 변경 이력 미리보기 파일을 `doc/en/_changelog_towncrier_draft.rst`에 두었습니다. 이 파일은 더 이상 Git에서 무시되지 않으므로 기여자의 개발 환경에서 추적되지 않는 파일로 나타날 수 있습니다. 이를 해결하려면 기여자가 다음 명령을 실행해 정리할 수 있습니다:

  ```console
  $ git clean -x -i -- doc/en/_changelog_towncrier_draft.rst
  ```

  [@webknjaz](https://github.com/sponsors/webknjaz)님 작성
- [#12498](https://github.com/pytest-dev/pytest/issues/12498): 문서화되지 않았던 모든 `tox` 환경에 이제 설명이 있습니다. 터미널에서 `tox -av`를 호출하여 개발 환경에서 나열할 수 있습니다.

  [@webknjaz](https://github.com/sponsors/webknjaz)님 작성
- [#12501](https://github.com/pytest-dev/pytest/issues/12501): 독자층에 맞춘 더 정확한 범주를 도입하도록 변경 이력 구성을 업데이트했습니다. 이전에는 의미가 불분명하고 넓은 `trivial` 변경 이력 조각 타입이 있었습니다. 이를 제거하고 이제 그 자리에 `contrib`, `misc`, `packaging`을 둡니다.

  새로운 변경 사항 타입은 다운스트림 패키저와 프로젝트 기여자인 독자를 대상으로 합니다. 또한 다른 곳에 맞지 않는 미지정 업데이트를 위해 기타 절을 유지합니다.

  [@webknjaz](https://github.com/sponsors/webknjaz)님 작성
- [#12502](https://github.com/pytest-dev/pytest/issues/12502): 플러그인 목록을 업데이트하는 풀 리퀘스트를 만드는 GitHub 자동화의 사용자 경험을 업데이트했습니다. 이전에는 관리자가 CI 실행을 일으키기 위해 자동 생성된 풀 리퀘스트를 닫았다가 다시 열어야 했습니다. 이제부터는 대신 `Ready for review` 버튼만 클릭하면 됩니다.

  [@webknjaz](https://github.com/sponsors/webknjaz)님 작성
- [#12522](https://github.com/pytest-dev/pytest/issues/12522): 서드파티 [sphinx-issues](https://pypi.org/project/sphinx-issues) Sphinx 확장의 구현을 사용하기 시작함에 따라 `:pull:` RST 역할을 더 짧은 `:pr:`로 대체했습니다. [@webknjaz](https://github.com/sponsors/webknjaz)님 작성.
- [#12531](https://github.com/pytest-dev/pytest/issues/12531): 실패할 것으로 예상된다고 표시된 pytest 자체 테스트를 커버리지 보고서에서 제외하도록 커버리지 보고 구성을 업데이트했습니다. 이는 불안정한 테스트가 결과 수치에 미치는 영향을 줄이는 효과가 있습니다.

  [@webknjaz](https://github.com/sponsors/webknjaz)님 작성
- [#12533](https://github.com/pytest-dev/pytest/issues/12533): `extlinks` Sphinx 확장을 더 이상 활성화하지 않습니다. 이와 함께 이 확장이 선언하던 `:bpo:` 역할도 제거했습니다. BPO 자체는 몇 년 전 GitHub로 마이그레이션되었으며, 해당 이슈는 GitHub 이슈 번호와 `sphinx-issues` 확장이 구현하는 `:issue:` 역할을 사용해 연결할 수 있습니다.

  [@webknjaz](https://github.com/sponsors/webknjaz)님 작성
- [#12562](https://github.com/pytest-dev/pytest/issues/12562): `:user:` RST 역할을 사용할 때 생길 수 있는 오타를 이제 pre-commit 도구 통합을 통해 린트합니다. [@webknjaz](https://github.com/sponsors/webknjaz)님 작성.

## pytest 8.2.2 (2024-06-04)

### 버그 수정

- [#12355](https://github.com/pytest-dev/pytest/issues/12355): 상위 범위 매개변수가 많이 관련된 특정 매개변수화 패턴에서 발생할 수 있는 심각한 성능 저하를 수정합니다.
- [#12367](https://github.com/pytest-dev/pytest/issues/12367): unittest 클래스 인스턴스(테스트마다 새로 생성됨)가 테스트 해체 시 즉시 해제되지 않고 세션 해체 시에만 해제되던 pytest 8.2.0의 회귀를 수정합니다.
- [#12381](https://github.com/pytest-dev/pytest/issues/12381): 동시 캐시 디렉터리(`.pytest_cache`) 생성으로 발생할 수 있는 “Directory not empty” 크래시를 수정합니다. pytest 8.2.0에서 발생한 회귀입니다.

### 문서 개선

- [#12290](https://github.com/pytest-dev/pytest/issues/12290): Sphinx 테마를 Flask 대신 Furo를 사용하도록 업데이트하여 다크 모드 테마를 활성화했습니다.
- [#12356](https://github.com/pytest-dev/pytest/issues/12356): 불안정한 테스트 디버깅에 관한 문서에 하위 절을 추가하여 pytest의 스레드 안전성 부족이 불안정성의 원인이 될 수 있음을 언급했습니다.
- [#12363](https://github.com/pytest-dev/pytest/issues/12363): 검색 엔진 결과에 오래된 문서가 나타나는 것을 줄이기 위해 문서 웹 페이지가 이제 정규(canonical) 버전으로 연결됩니다.

## pytest 8.2.1 (2024-05-19)

### 개선

- [#12334](https://github.com/pytest-dev/pytest/issues/12334): Python 3.13 지원(작성 시점 기준 beta1).

### 버그 수정

- [#12120](https://github.com/pytest-dev/pytest/issues/12120): 명령줄에서 선택되지 않은 디렉터리 때문에 발생하는 `PermissionError` 크래시를 수정합니다.
- [#12191](https://github.com/pytest-dev/pytest/issues/12191): 테스트 수집 중의 키보드 인터럽트와 시스템 종료를 이제 올바르게 처리합니다.
- [#12300](https://github.com/pytest-dev/pytest/issues/12300): squashfuse_ll에서 마운트 지점이 읽기 전용임을 나타내는 다른 방식인 ‘Function not implemented’ 오류의 처리를 수정했습니다.
- [#12308](https://github.com/pytest-dev/pytest/issues/12308): 자동으로 생성된 `.pytest_cache` 디렉터리의 권한이 예상되는 `rwxr-xr-x` 대신 `rwx------`가 되던 pytest 8.2.0의 회귀를 수정합니다.

### 사소한/내부 변경 사항

- [#12333](https://github.com/pytest-dev/pytest/issues/12333): pytest 릴리스는 이제 GitHub가 최근 지원하는 [아티팩트 증명(Artifact Attestation)](https://github.blog/2024-05-02-introducing-artifact-attestations-now-in-public-beta/)을 사용해 증명되므로, 사용자가 pytest의 sdist 및 휠 아티팩트의 출처를 검증할 수 있습니다.

## pytest 8.2.0 (2024-04-27)

### 호환성을 깨는 변경 사항

- [#12089](https://github.com/pytest-dev/pytest/pull/12089): pytest는 이제 `MyTestCase('runTest')`를 사용해 [`unittest.TestCase`](../python/library/unittest.md#unittest.TestCase "(python에서)") 서브클래스를 자유롭게 인스턴스화할 수 있을 것을 요구합니다.

  클래스가 이를 허용하지 않으면 수집 중에 `AttributeError: 'MyTestCase' object has no attribute 'runTest'` 같은 오류를 볼 수 있습니다.

  `__init__`을 재정의하지 않거나, `__init__`에서 `getattr` 등을 사용해 테스트 메서드에 접근하지 않는 클래스는 영향을 받지 않습니다.

  그렇게 하는 클래스는 [unittest.TestCases의 구현](https://github.com/python/cpython/blob/51aefc5bf907ddffaaf083ded0de773adcdf08c8/Lib/unittest/case.py#L419-L426)에서처럼 `"runTest"`가 주어질 때 크래시하지 않도록 주의해야 합니다. 또는 `__init__` 대신 [`setUp`](../python/library/unittest.md#unittest.TestCase.setUp "(python에서)")의 사용을 고려하세요.

  `tornado.AsyncTestCase`를 사용하다가 이 문제를 겪는다면 [이슈 12263](https://github.com/pytest-dev/pytest/issues/12263)을 참고하세요.

  추상 `TestCase` 서브클래스를 사용하다가 이 문제를 겪는다면 [이슈 12275](https://github.com/pytest-dev/pytest/issues/12275)를 참고하세요.

  경위: 처음에는 이 변경이 사용자 정의 TestCase 구현에 미치는 영향이 제대로 고려되지 않았고, 그래서 마이너 릴리스에서 이루어졌습니다. 불편을 드려 죄송합니다.

### 사용 중단

- [#12069](https://github.com/pytest-dev/pytest/issues/12069): 다음 훅 중 하나의 구현이, 대체된 `pathlib.Path` 매개변수 대신 사용 중단된 `py.path.local` 매개변수를 요청하면 이제 사용 중단 경고가 발생합니다:

  - [`pytest_ignore_collect`](reference/reference.md#std-hook-pytest_ignore_collect) - `path` 매개변수 - 대신 `collection_path`를 사용하세요.
  - [`pytest_collect_file`](reference/reference.md#std-hook-pytest_collect_file) - `path` 매개변수 - 대신 `file_path`를 사용하세요.
  - [`pytest_pycollect_makemodule`](reference/reference.md#std-hook-pytest_pycollect_makemodule) - `path` 매개변수 - 대신 `module_path`를 사용하세요.
  - [`pytest_report_header`](reference/reference.md#std-hook-pytest_report_header) - `startdir` 매개변수 - 대신 `start_path`를 사용하세요.
  - [`pytest_report_collectionfinish`](reference/reference.md#std-hook-pytest_report_collectionfinish) - `startdir` 매개변수 - 대신 `start_path`를 사용하세요.

  대체 매개변수는 pytest 7.0.0부터 사용할 수 있습니다. 이전 매개변수는 pytest 9.0.0에서 제거됩니다.

  자세한 내용은 [훅의 py.path.local 인수를 pathlib.Path로 대체](deprecations.md#legacy-path-hooks-deprecated)를 참고하세요.

### 기능

- [#11871](https://github.com/pytest-dev/pytest/issues/11871): 접두사 문자 `@`를 사용해 파일에서 명령줄 인수를 읽는 기능을 지원합니다. 예: `pytest @tests.txt`. 파일에는 한 줄에 인수가 하나씩 있어야 합니다.

  자세한 내용은 [파일에서 인수 읽기](how-to/usage.md#args-from-file)를 참고하세요.

### 개선

- [#11523](https://github.com/pytest-dev/pytest/issues/11523): 모듈을 찾았지만 [`ModuleNotFoundError`](../python/builtins/exceptions.md#ModuleNotFoundError "(python에서)") 대신 [`ImportError`](../python/builtins/exceptions.md#ImportError "(python에서)")를 발생시키면 [`pytest.importorskip()`](reference/reference.md#pytest.importorskip "pytest.importorskip")이 이제 경고를 냅니다.

  이 경고는 [`pytest.importorskip()`](reference/reference.md#pytest.importorskip "pytest.importorskip")에 `exc_type=ImportError`를 전달하여 억제할 수 있습니다.

  자세한 내용은 [ImportError에 대한 pytest.importorskip의 기본 동작](deprecations.md#import-or-skip-import-error)을 참고하세요.
- [#11728](https://github.com/pytest-dev/pytest/issues/11728): `unittest` 기반 테스트에서 클래스 정리 중의 예외([`TestCase.addClassCleanup`](../python/library/unittest.md#unittest.TestCase.addClassCleanup "(python에서)")으로 등록된 함수가 발생시킨 것)를 이제 조용히 실패하는 대신 보고합니다.
- [#11777](https://github.com/pytest-dev/pytest/issues/11777): `-vv`가 주어지면 `short test summary info` 절에서 더 이상 텍스트를 잘라내지 않습니다.
- [#12112](https://github.com/pytest-dev/pytest/issues/12112): [`consider_namespace_packages`](reference/reference.md#confval-consider_namespace_packages)가 활성화되었을 때의 네임스페이스 패키지 감지를 개선하여 더 많은 상황(예: 편집 가능 설치)을 다룹니다.
- [#9502](https://github.com/pytest-dev/pytest/issues/9502): pytest 세션 시작 시 정의되고 이후 정의가 해제되는 [`PYTEST_VERSION`](reference/reference.md#envvar-PYTEST_VERSION) 환경 변수를 추가했습니다. 이 변수는 `pytest.__version__` 값을 담으며, 무엇보다 코드가 pytest 실행 안에서 동작 중인지 쉽게 확인하는 데 사용할 수 있습니다.

### 버그 수정

- [#12065](https://github.com/pytest-dev/pytest/issues/12065): `setup_method`와 `@staticmethod`나 `@classmethod`를 사용하는 테스트가 포함된 테스트 클래스가 `AttributeError: 'NoneType' object has no attribute 'setup_method'`로 크래시하던 pytest 8.0.0의 회귀를 수정했습니다.

  이제 `@staticmethod`와 `@classmethod`를 사용하는 테스트의 [`request.instance`](reference/reference.md#pytest.FixtureRequest.instance "pytest.FixtureRequest.instance") 어트리뷰트는 정적이지 않은 메서드에서처럼 더 이상 `None`이 아니라 클래스의 새 인스턴스입니다. 이전에는 `None`이었으며, 그러한 테스트의 모든 픽스처가 하나의 `self`를 공유했습니다.
- [#12135](https://github.com/pytest-dev/pytest/issues/12135): 픽스처가 자신이 요청하는 픽스처에 종료자를 여러 번 추가하면 일부 경우에 해체 순서가 불안정하고 직관적이지 않게 되던 문제를 수정했습니다.
- [#12194](https://github.com/pytest-dev/pytest/issues/12194): `--importmode=importlib`와 `--doctest-modules`를 사용할 때 하위 모듈이 부모 모듈의 어트리뷰트로 나타나지 않던 버그를 수정했습니다.
- [#1489](https://github.com/pytest-dev/pytest/issues/1489): 상위 범위 픽스처의 해체가 초기화된 순서의 역순으로 이루어지지 않던 일부 경우를 수정했습니다.

### 사소한/내부 변경 사항

- [#12069](https://github.com/pytest-dev/pytest/issues/12069): 이제 `pluggy>=1.5.0`이 필요합니다.
- [#12167](https://github.com/pytest-dev/pytest/issues/12167): [캐시](how-to/cache.md#cache): 원자적 의미론을 제공하기 위해 지원 파일(`CACHEDIR.TAG`, `.gitignore` 등)을 임시 디렉터리에 생성합니다.

## pytest 8.1.2 (2024-04-26)

### 버그 수정

- [#12114](https://github.com/pytest-dev/pytest/issues/12114): `numpy` 배열과 함께 사용하고 다른 타입과 비교할 때 [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx")에서 발생하던 오류를 수정했습니다.

## pytest 8.1.1 (2024-03-08)

참고

이 릴리스는 일반적인 버그 수정 릴리스가 아닙니다. PyPI에서 철회된 `8.1.0`의 후속으로서 새 기능과 개선을 포함합니다.

### 기능

- [#11475](https://github.com/pytest-dev/pytest/issues/11475): 기본값이 `False`인 새 [`consider_namespace_packages`](reference/reference.md#confval-consider_namespace_packages) 구성 옵션을 추가했습니다.

  `True`로 설정하면 pytest는 모듈을 임포트할 때 [네임스페이스 패키지](https://packaging.python.org/en/latest/guides/packaging-namespace-packages)의 일부인 모듈을 식별하려고 시도합니다.
- [#11653](https://github.com/pytest-dev/pytest/issues/11653): 테스트 실행 상세도를 세밀하게 제어하기 위한 새 [`verbosity_test_cases`](reference/reference.md#confval-verbosity_test_cases) 구성 옵션을 추가했습니다. 자세한 내용은 [세밀한 상세도](how-to/output.md#pytest-fine-grained-verbosity)를 참고하세요.

### 개선

- [#10865](https://github.com/pytest-dev/pytest/issues/10865): [`pytest.warns()`](reference/reference.md#pytest.warns "pytest.warns")가 이제 [`warnings.warn()`](../python/library/warnings.md#warnings.warn "(python에서)")이 `str`이나 `Warning`으로 호출되었는지 유효성을 검사합니다. 현재 Python에서는 다른 타입을 사용할 수 있지만, 그러면 [`warnings.filterwarnings()`](../python/library/warnings.md#warnings.filterwarnings "(python에서)")로 그 경고를 필터링할 때 예외가 발생합니다(논의는 [CPython #103577](https://github.com/python/cpython/issues/103577) 참고). 이는 CPython의 버그로 볼 수 있지만, 이 검사가 없을 때 나오는 오류 메시지가 혼란스러우므로 pytest에 보호 장치를 두기로 했습니다.
- [#11311](https://github.com/pytest-dev/pytest/issues/11311): 구성 파일이 정의되지 않은 호출에서 경로에 `--override-ini`를 사용하면 현재 작업 디렉터리를 상대 디렉터리로 사용합니다.

  이전에는 이 경우 [`AssertionError`](../python/builtins/exceptions.md#AssertionError "(python에서)")가 발생했습니다.
- [#11475](https://github.com/pytest-dev/pytest/issues/11475): [–import-mode=importlib](explanation/pythonpath.md#import-mode-importlib)가 이제 표준 임포트 메커니즘을 사용해(그러나 여전히 [`sys.path`](../python/library/sys.md#sys.path "(python에서)")를 변경하지 않고) 모듈 임포트를 시도하며, 그것이 실패할 때만 모듈을 직접 임포트하는 방식으로 폴백합니다.

  즉 설치된 패키지는 모듈 이름이 항상 경로에서 도출되는(예: `.env310.lib.site_packages.app.core.models`) 대신, 가능하면 먼저 정규 이름(예: `app.core.models`)으로 임포트됩니다.
- [#11801](https://github.com/pytest-dev/pytest/issues/11801): 노드에 [`iter_parents()`](reference/reference.md#pytest.nodes.Node.iter_parents "_pytest.nodes.Node.iter_parents") 헬퍼 메서드를 추가했습니다. [`listchain`](reference/reference.md#pytest.nodes.Node.listchain "_pytest.nodes.Node.listchain")과 비슷하지만 아래에서 위로 진행하며, 리스트가 아니라 이터레이터를 반환합니다.
- [#11850](https://github.com/pytest-dev/pytest/issues/11850): Python>=3.12에서 사후 디버깅을 위한 [`sys.last_exc`](../python/library/sys.md#sys.last_exc "(python에서)") 지원을 추가했습니다.
- [#11962](https://github.com/pytest-dev/pytest/issues/11962): 구성 파일로 적합한 다른 후보를 찾지 못하면 (`[tool.pytest.ini_options]` 테이블이 없더라도) `pyproject.toml`을 구성 파일로 간주하고 이것이 `rootdir`을 정의합니다.
- [#11978](https://github.com/pytest-dev/pytest/issues/11978): 로깅 플러그인에 로그 파일에 덧붙이기를 가능하게 하는 `--log-file-mode` 옵션을 추가합니다. 이 옵션은 `"w"`나 `"a"`를 받으며 기본값은 `"w"`입니다.

  이전에는 모드가 로깅 전에 파일을 비우는 `"w"`로 하드코딩되어 있었습니다.
- [#12047](https://github.com/pytest-dev/pytest/issues/12047): 한 픽스처의 여러 종료자가 예외를 발생시키면 이제 모든 예외가 예외 그룹으로 보고됩니다. 이전에는 첫 번째 예외만 보고되었습니다.

### 버그 수정

- [#11475](https://github.com/pytest-dev/pytest/issues/11475): `--importmode=importlib`가 테스트가 아닌 모듈을 두 번 이상 임포트하던 회귀를 수정했습니다.
- [#11904](https://github.com/pytest-dev/pytest/issues/11904): `--pyargs`를 사용할 때 권한 오류로 테스트 수집이 실패하던 pytest 8.0.0의 회귀를 수정했습니다.

  이 변경은 `--pyargs`로 지정한 테스트의 수집 트리를 개선합니다. pytest 8.0 및 8 미만과의 비교는 [#12043](https://github.com/pytest-dev/pytest/pull/12043)을 참고하세요.
- [#12011](https://github.com/pytest-dev/pytest/issues/12011): `--doctest-modules`가 전달되면 `setup_module` xunit 스타일 픽스처가 실행되지 않던 8.0.1의 회귀를 수정했습니다.
- [#12014](https://github.com/pytest-dev/pytest/issues/12014): 픽스처에 사용된 마크에 대해 경고할 때 사용하는 `stacklevel`을 수정합니다.
- [#12039](https://github.com/pytest-dev/pytest/issues/12039): Windows CI에서 [`tmp_path`](reference/reference.md#std-fixture-tmp_path)를 사용해 만든 테스트가 여러 번 수집되던 `8.0.2`의 회귀를 수정했습니다.

### 문서 개선

- [#11790](https://github.com/pytest-dev/pytest/issues/11790): `tmp_path` 픽스처를 사용해 생성된 임시 디렉터리의 보존을 더 자세히 문서화했습니다.

### 사소한/내부 변경 사항

- [#11785](https://github.com/pytest-dev/pytest/issues/11785): 비공개 함수에 일부 변경이 이루어졌으며, 이에 접근하는 플러그인에 영향을 줄 수 있습니다:

  - `FixtureManager._getautousenames()`는 이제 nodeid 대신 `Node` 자체를 받습니다.
  - `FixtureManager.getfixturedefs()`는 이제 nodeid 대신 `Node` 자체를 받습니다.
  - `_pytest.nodes.iterparentnodeids()` 함수를 대체 없이 제거했습니다. 대신 노드 계층 구조 자체를 순회하는 것이 좋습니다. 정말 필요하다면 이전 pytest 릴리스에서 함수를 복사하세요.
- [#12069](https://github.com/pytest-dev/pytest/issues/12069): 다음 기능의 사용 중단을 `9.0.0`으로 연기했습니다:

  - [Node 생성자의 fspath 인수를 pathlib.Path로 대체](deprecations.md#node-ctor-fspath-deprecation).
  - [훅의 py.path.local 인수를 pathlib.Path로 대체](deprecations.md#legacy-path-hooks-deprecated).

  `8.1.0`이 릴리스된 뒤 임박한 제거에 관한 경고가 표시되지 않고 있었음이 발견되어, 팀은 제거를 되돌리기로 결정했습니다.

  이것이 `8.1.0`이 철회된 이유입니다.

## pytest 8.1.0(철회됨)

참고

이 릴리스는 **철회되었습니다**. 일부 경고가 예상대로 표시되지 않아 적절한 경고 기간 없이 일부 플러그인을 깨뜨렸습니다.

[#12069](https://github.com/pytest-dev/pytest/issues/12069)을 참고하세요.

## pytest 8.0.2 (2024-02-24)

### 버그 수정

- [#11895](https://github.com/pytest-dev/pytest/issues/11895): 최초 경로에 경로의 짧은 버전(예: `c:\PROGRA~1\tests`)이 포함된 Windows에서의 수집을 수정합니다.
- [#11953](https://github.com/pytest-dev/pytest/issues/11953): `getstatementrange_ast`에서 발생하는 `IndexError` 크래시를 수정합니다.
- [#12021](https://github.com/pytest-dev/pytest/issues/12021): 최대 실패 수에 도달하면 세션 픽스처 해체가 여러 번 실행될 수 있는 회귀를 pytest-xdist에 일으켰기 때문에, pytest 8.0.0의 `--maxfail` 처리에 대한 수정을 되돌렸습니다.

## pytest 8.0.1 (2024-02-16)

### 버그 수정

- [#11875](https://github.com/pytest-dev/pytest/issues/11875): Python 3.13에서 [`getpass.getuser()`](../python/library/getpass.md#getpass.getuser "(python에서)")의 오류를 올바르게 처리합니다.
- [#11879](https://github.com/pytest-dev/pytest/issues/11879): `ExceptionInfo._stringify_exception`이 [`pytest.raises()`](reference/reference.md#pytest.raises "pytest.raises")를 크래시시킬 수 있는 경계 사례를 수정합니다.
- [#11906](https://github.com/pytest-dev/pytest/issues/11906): `__init__`에 매개변수가 둘 이상 있는 사용자 정의 경고 서브클래스를 사용할 때의 [`pytest.warns()`](reference/reference.md#pytest.warns "pytest.warns") 회귀를 수정합니다.
- [#11907](https://github.com/pytest-dev/pytest/issues/11907): [`pytest.warns()`](reference/reference.md#pytest.warns "pytest.warns") 블록 안에서 [`pytest.skip()`](reference/reference.md#pytest.skip "pytest.skip") 및 비슷한 제어 흐름 예외를 호출하면 전파되지 않고 억제되던 pytest 8.0.0의 회귀를 수정합니다.
- [#11929](https://github.com/pytest-dev/pytest/issues/11929): 모듈에 정의된 autouse 픽스처가 그 모듈의 doctest에서 무시되던 pytest 8.0.0의 회귀를 수정합니다.
- [#11937](https://github.com/pytest-dev/pytest/issues/11937): 일부 상황에서 항목이 역순으로 수집되던 pytest 8.0.0의 회귀를 수정합니다.

## pytest 8.0.0 (2024-01-27)

### 버그 수정

- [#11842](https://github.com/pytest-dev/pytest/issues/11842): JUnit XML 파일을 쓸 때 [skip](reference/reference.md#pytest-mark-skip-ref) 마크의 `reason`을 올바르게 이스케이프합니다.
- [#11861](https://github.com/pytest-dev/pytest/issues/11861): `%f` 지정자가 있는 `log-date-format`을 사용할 때 마이크로초가 `1_000_000`을 초과하여 테스트 스위트가 크래시할 수 있던 문제를 방지합니다.

## pytest 8.0.0rc2 (2024-01-17)

### 개선

- [#11233](https://github.com/pytest-dev/pytest/issues/11233): xfail과 xpass에 대한 `-r` 개선:

  - `-rx`가 설정되면 xfail의 트레이스백을 보고합니다.
  - `-rX`가 설정되면 xpass의 캡처된 출력을 보고합니다.
  - xpass의 경우 xfail이 표시되는 방식과 맞추기 위해 요약에서 테스트 이름과 사유 사이에 `-`를 추가합니다.
- [#11825](https://github.com/pytest-dev/pytest/issues/11825): [`pytest_plugin_registered`](reference/reference.md#std-hook-pytest_plugin_registered) 훅에 `plugin`이 등록된 이름을 담는 새 `plugin_name` 매개변수가 있습니다.

### 버그 수정

- [#11706](https://github.com/pytest-dev/pytest/issues/11706): `--maxfail`이나 `--stepwise`를 사용할 때 상위 범위 픽스처의 해체 오류 보고를 수정합니다.

  참고: 이 변경은 pytest-xdist에 일으킨 [회귀](https://github.com/pytest-dev/pytest-xdist/issues/1024)를 수정하기 위해 pytest 8.0.2에서 되돌려졌습니다.
- [#11758](https://github.com/pytest-dev/pytest/issues/11758): `if highlighted[-1] == "\n" and source[-1] != "\n"`에서 발생하던 `IndexError: string index out of range` 크래시를 수정했습니다. 이 버그는 pytest 8.0.0rc1에서 도입되었습니다.
- [#9765](https://github.com/pytest-dev/pytest/issues/9765), [#11816](https://github.com/pytest-dev/pytest/issues/11816): 유일한 오류가 `assert mod not in mods`인, 일부 사용자를 괴롭히던 답답한 버그를 수정했습니다. 이 문제는 `str(Path(mod))`와 `mod.__file__`이 반드시 같은 문자열을 만들지는 않는데도 코드의 일부 위치에서 잘못 서로 바꿔 사용되었기 때문에 발생했습니다.

  이 수정은 새 매개변수를 도입하여 `PytestPluginManager.consider_conftest`의 내부 API도 깨뜨렸습니다. *비공개*로 표시되어 있더라도 외부 코드에서 사용 중일 수 있으므로 언급합니다.

## pytest 8.0.0rc1 (2023-12-30)

### 호환성을 깨는 변경 사항

#### 이전 사용 중단이 이제 오류가 됨

- [#7363](https://github.com/pytest-dev/pytest/issues/7363): **PytestRemovedIn8Warning 사용 중단 경고가 이제 기본적으로 오류입니다.**

  사용 중단된 기능을 가능한 한 혼란 없이 제거하려는 계획에 따라, `PytestRemovedIn8Warning` 타입의 모든 경고는 이제 기본적으로 경고 메시지 대신 오류를 냅니다.

  **영향을 받는 기능은 pytest 8.1에서 실제로 제거됩니다**. 기존 코드를 업데이트하는 방법은 문서의 [사용 중단과 제거](deprecations.md#deprecations) 절을 참고하세요.

  pytest `8.0.X` 계열에서는 임시방편으로 `pytest.ini` 파일에 다음을 추가하여 오류를 다시 경고로 바꿀 수 있습니다:

  ```ini
  [pytest]
  filterwarnings =
      ignore::pytest.PytestRemovedIn8Warning
  ```

  그러나 이 방법은 pytest `8.1`이 릴리스되면 더 이상 동작하지 않습니다.

  특정 기능의 제거에 대해 **우려되는 점이 있다면** [#7363](https://github.com/pytest-dev/pytest/issues/7363)에 댓글을 남겨 주세요.

#### 버전 호환성

- [#11151](https://github.com/pytest-dev/pytest/issues/11151): [2023-06-27에 수명이 종료된](https://devguide.python.org/versions/) Python 3.7 지원을 중단했습니다.
- 이제 `pluggy>=1.3.0`이 필요합니다.

#### 수집 변경 사항

이 버전에서는 pytest의 수집 단계, 특히 파일 시스템 디렉터리와 Python 패키지를 수집하는 방식에 호환성을 깨는 변경을 여러 가지 적용하여, 결함을 수정하고 pytest 내부의 정리와 개선을 가능하게 했습니다. 이 변경에 대해서는 사용 중단 기간을 둘 수 없었습니다.

- [#7777](https://github.com/pytest-dev/pytest/issues/7777): 플러그인이 변경하지 않는 한 파일과 디렉터리를 이제 함께 알파벳순으로 수집합니다. 이전에는 파일을 디렉터리보다 먼저 수집했습니다. 아래 예제를 참고하세요.
- [#8976](https://github.com/pytest-dev/pytest/issues/8976): `pytest pkg/__init__.py`를 실행하면 이제 `pkg/__init__.py` 파일(모듈)만 수집합니다. 이전에는 디렉터리의 다른 테스트 파일을 포함해 전체 `pkg` 패키지를 수집했지만, ([`python_files`](reference/reference.md#confval-python_files)를 변경해 `__init__.py` 파일을 허용하지 않는 한) `__init__.py` 파일 자체의 테스트는 제외했습니다.

  패키지 전체를 수집하려면 디렉터리만 지정하세요: `pytest pkg`.
- [#11137](https://github.com/pytest-dev/pytest/issues/11137): [`pytest.Package`](reference/reference.md#pytest.Package "pytest.Package")는 더 이상 [`pytest.Module`](reference/reference.md#pytest.Module "pytest.Module")이나 [`pytest.File`](reference/reference.md#pytest.File "pytest.File")이 아닙니다.

  `Package` 수집기 노드는 Python 패키지, 즉 `__init__.py` 파일이 있는 디렉터리를 나타냅니다. 이전에는 `Package`가 (단일 Python 모듈을 나타내는) `pytest.Module`의 하위 타입이었고, 그 모듈은 `__init__.py` 파일이었습니다. 이는 설계 실수로 판단되었습니다(자세한 내용은 [#11137](https://github.com/pytest-dev/pytest/issues/11137)과 [#7777](https://github.com/pytest-dev/pytest/issues/7777) 참고).

  이제 `Package` 노드의 `path` 속성은 `__init__.py` 파일 대신 패키지 디렉터리를 가리킵니다.

  `__init__.py`에 대한 (`Package`가 아닌) `Module` 노드는 수집 중에 선택되면(예: `__init__.py` 파일을 포함하도록 [`python_files`](reference/reference.md#confval-python_files)를 설정한 경우) 여전히 존재할 수 있습니다.
- [#7777](https://github.com/pytest-dev/pytest/issues/7777): 파일 시스템 디렉터리에 대한 모든 수집기 노드가 상속해야 하는 새 [`pytest.Directory`](reference/reference.md#pytest.Directory "pytest.Directory") 기본 수집 노드를 추가했습니다. 이는 파일 노드에 대한 기존 [`pytest.File`](reference/reference.md#pytest.File "pytest.File")과 유사합니다.

  [`pytest.Package`](reference/reference.md#pytest.Package "pytest.Package")를 [`pytest.Directory`](reference/reference.md#pytest.Directory "pytest.Directory")의 하위 클래스로 변경했습니다. `Package`는 Python 패키지인 파일 시스템 디렉터리, 즉 `__init__.py` 파일이 있는 디렉터리를 나타냅니다.

  [`pytest.Package`](reference/reference.md#pytest.Package "pytest.Package")는 이제 자체 디렉터리의 파일만 수집합니다. 이전에는 재귀적으로 수집했습니다. 하위 디렉터리는 각자의 수집기 노드로 수집되고, 그 노드가 다시 스스로를 수집하므로 파일 시스템 계층 구조를 반영하는 수집 트리가 만들어집니다.

  [`pytest.Directory`](reference/reference.md#pytest.Directory "pytest.Directory")의 서브클래스인 새 [`pytest.Dir`](reference/reference.md#pytest.Dir "pytest.Dir") 구체 수집 노드를 추가했습니다. 이 노드는 [`pytest.Package`](reference/reference.md#pytest.Package "pytest.Package")가 아닌, 즉 `__init__.py` 파일을 포함하지 않는 파일 시스템 디렉터리를 나타냅니다. `Package`와 마찬가지로 자체 디렉터리의 파일만 수집합니다.

  [`pytest.Session`](reference/reference.md#pytest.Session "pytest.Session")은 이제 디렉터리로 재귀하지 않고 최초 인수만 수집합니다. 이 작업은 이제 디렉터리 수집기 노드의 [`재귀적 확장 과정`](reference/reference.md#pytest.Collector.collect "pytest.Collector.collect")이 수행합니다.

  [`session.name`](reference/reference.md#pytest.Session.name "pytest.Session.name")은 이제 `""`입니다. 이전에는 rootdir의 디렉터리 이름이었습니다. 이는 항상 `""`이었던 [`session.nodeid`](reference/reference.md#pytest.nodes.Node.nodeid "_pytest.nodes.Node.nodeid")와 일치합니다.

  이제 rootdir 안에 있는 초기 인수에 대해, 수집 트리는 [rootdir](reference/customize.md#rootdir)까지의 디렉터리/패키지를 포함합니다. rootdir 밖의 파일은 바로 위 디렉터리/패키지만 수집합니다. 다만 rootdir 밖에서 수집하는 것은 권장하지 않습니다.

  예를 들어 다음과 같은 파일 시스템 트리가 있을 때:

  ```python
  myroot/
      pytest.ini
      top/
      ├── aaa
      │   └── test_aaa.py
      ├── test_a.py
      ├── test_b
      │   ├── __init__.py
      │   └── test_b.py
      ├── test_c.py
      └── zzz
          ├── __init__.py
          └── test_zzz.py
  ```

  `pytest --collect-only top/`이 표시하는 수집 트리(명확성을 위해 원래는 숨겨지는 [`Session`](reference/reference.md#pytest.Session "pytest.Session") 노드를 추가함)는 이제 다음과 같습니다:

  ```python
  <Session>
    <Dir myroot>
      <Dir top>
        <Dir aaa>
          <Module test_aaa.py>
            <Function test_it>
        <Module test_a.py>
          <Function test_it>
        <Package test_b>
          <Module test_b.py>
            <Function test_it>
        <Module test_c.py>
          <Function test_it>
        <Package zzz>
          <Module test_zzz.py>
            <Function test_it>
  ```

  이전에는 다음과 같았습니다:

  ```python
  <Session>
    <Module top/test_a.py>
      <Function test_it>
    <Module top/test_c.py>
      <Function test_it>
    <Module top/aaa/test_aaa.py>
      <Function test_it>
    <Package test_b>
      <Module test_b.py>
        <Function test_it>
    <Package zzz>
      <Module test_zzz.py>
        <Function test_it>
  ```

  수집 트리의 특정한 형태에 의존하는 코드나 플러그인은 수정이 필요할 수 있습니다.
- [#11676](https://github.com/pytest-dev/pytest/issues/11676): 클래스 [`Node`](reference/reference.md#pytest.nodes.Node "_pytest.nodes.Node"), [`Collector`](reference/reference.md#pytest.Collector "pytest.Collector"), [`Item`](reference/reference.md#pytest.Item "pytest.Item"), [`File`](reference/reference.md#pytest.File "pytest.File"), [`FSCollector`](reference/reference.md#pytest.nodes.FSCollector "_pytest.nodes.FSCollector")가 이제 추상으로 표시됩니다([`abc`](../python/library/abc.md#module-abc "(python에서)") 참고).

  이 변경이 사용자와 플러그인 작성자에게 영향을 줄 것으로 예상하지 않으며, 코드가 이미 잘못되었거나 문제가 있을 때만 오류를 일으킵니다.

#### 기타 호환성을 깨는 변경 사항

사용 중단이 불가능했던 호환성을 깨는 변경 사항입니다.

- [#11282](https://github.com/pytest-dev/pytest/issues/11282): 구성 옵션을 정의할 때 `default` 매개변수의 처리를 정상화했습니다.

  이전에는 [`parser.addini`](reference/reference.md#pytest.Parser.addini "pytest.Parser.addini")에 `default`를 제공하지 않고 테스트 세션에서 구성 옵션 값이 정의되지 않으면, [`config.getini`](reference/reference.md#pytest.Config.getini "pytest.Config.getini") 호출이 `type`이 제공되었는지 여부에 따라 각각 *빈 리스트* 또는 *빈 문자열*을 반환했으며, 이는 분명히 잘못된 것입니다. 또한 옵션을 정의할 때 `default=None`을 명시적으로 사용해도 `None`이 존중되지 않았습니다.

  이제 [`parser.addini`](reference/reference.md#pytest.Parser.addini "pytest.Parser.addini")의 동작은 다음과 같습니다:

  - `default`를 전달하지 않았지만 `type`을 제공하면 타입별 기본값을 반환합니다. 예를 들어 `type=bool`은 `False`를, `type=str`은 `""`를 반환하는 식입니다.
  - `default=None`을 전달하고 테스트 세션에서 옵션이 정의되지 않으면 `type`과 관계없이 `None`을 반환합니다.
  - `default`와 `type`을 모두 제공하지 않으면 `type=str`로 가정하고 `""`를 기본값으로 반환합니다(이는 이전 동작과 같습니다).

  팀은 이 변경에 사용 중단 기간을 도입하지 않기로 결정했습니다. 커뮤니티에 이를 알리는 것과 구현하는 것 모두 복잡할 것이고, 드문 경우를 제외하면 이 변경이 기존 플러그인을 깨뜨리지 않을 것이라고 보기 때문입니다.
- [#11667](https://github.com/pytest-dev/pytest/issues/11667): pytest의 `setup.py` 파일을 제거했습니다. 예를 들어 `setup.py install`로 pytest를 설치하기 위해 이 파일에 의존했다면, 대안은 [setup.py를 직접 호출하지 말아야 하는 이유](https://blog.ganssle.io/articles/2021/10/setup-py-deprecated.html#summary)를 참고하세요.
- [#9288](https://github.com/pytest-dev/pytest/issues/9288): [`warns()`](reference/reference.md#pytest.warns "pytest.warns")가 이제 컨텍스트가 닫힐 때 일치하지 않은 경고를 다시 내보냅니다. 이전에는 모든 경고를 소비하여 함수와 일치하지 않은 경고를 숨겼습니다.

  이는 새 기능이지만, 많은 테스트 스위트가 경고 시 오류를 내도록 구성되어 있어 새로 다시 내보내는 경고 때문에 실패할 것이므로 호환성을 깨는 변경으로 공지합니다.
- 내부 `FixtureManager.getfixtureclosure` 메서드가 변경되었습니다. 이 메서드를 사용하거나 `FixtureManager`를 상속해 그 메서드를 덮어쓰는 플러그인은 이 변경에 맞춰야 합니다.

### 사용 중단

- [#10465](https://github.com/pytest-dev/pytest/issues/10465): `None`이 아닌 값을 반환하는 테스트 함수는 이제 `pytest.PytestRemovedIn8Warning` 대신 [`pytest.PytestWarning`](reference/reference.md#pytest.PytestWarning "pytest.PytestWarning")을 냅니다. 즉 앞으로 오류가 되지 않고 경고로 유지됩니다.
- [#3664](https://github.com/pytest-dev/pytest/issues/3664): 픽스처 함수에 마크를 적용하면 이제 경고를 냅니다. 픽스처의 마크는 아무런 효과가 없었지만, 픽스처에 마크(예: `usefixtures`)를 적용하고 동작하기를 기대하는 것은 흔한 사용자 오류입니다.

  이는 pytest 9.0에서 오류가 됩니다.

### 새 기능 및 개선

#### 개선된 diff

이 변경들은 단언문이 실패할 때 pytest가 출력하는 diff를 개선합니다. 구문 강조에는 `pygments` 패키지가 필요합니다.

- [#11520](https://github.com/pytest-dev/pytest/issues/11520): 매우 상세한(`-vv`) diff 출력이 이제 커다란 빨간 덩어리 대신 diff로 색칠됩니다.

  오류 보고의 Python 코드가 이제 Python으로 구문 강조됩니다.

  오류 보고의 섹션이 이제 더 잘 구분됩니다.
- [#1531](https://github.com/pytest-dev/pytest/issues/1531): 모든 표준 라이브러리 컨테이너 타입에 대한 매우 상세한 diff(`-vv`)를 개선했습니다. 이제 들여쓰기가 일관되고 여닫는 기호가 별도의 줄에 놓여 사용자에게 표시되는 diff가 줄어들 것입니다.

  이전에는 출력 생성에 표준 Python 프리티 프린터를 사용했는데, 이는 들여쓰기가 일관되지 않을 뿐만 아니라 여닫는 기호를 첫/마지막 항목과 같은 줄에 둡니다.
- [#10617](https://github.com/pytest-dev/pytest/issues/10617): 동등성 `==` 이외의 비교에 대해 더 포괄적인 집합 단언 재작성을 추가했으며, 이제 다음 연산이 더 나은 실패 메시지를 제공합니다: `!=`, `<=`, `>=`, `<`, `>`.

#### 단언 상세도의 개별 제어

- [#11387](https://github.com/pytest-dev/pytest/issues/11387): 실패한 단언문의 상세도를 세밀하게 제어하기 위한 새 [`verbosity_assertions`](reference/reference.md#confval-verbosity_assertions) 구성 옵션을 추가했습니다.

  다른 모든 것을 상세하게 만들지 않으면서 pytest가 항상 전체 diff를 보여 주기를 바란 적이 있다면, 바로 이 기능입니다.

  자세한 내용은 [세밀한 상세도](how-to/output.md#pytest-fine-grained-verbosity)를 참고하세요.

  플러그인 작성자는 [`config.get_verbosity`](reference/reference.md#pytest.Config.get_verbosity "pytest.Config.get_verbosity")를 사용해 특정 상세도 타입의 상세도 수준을 가져올 수 있습니다.

#### 예외 그룹과 `__notes__`에 대한 추가 지원

이 변경들은 예외 그룹에 대한 pytest의 지원을 개선합니다.

- [#10441](https://github.com/pytest-dev/pytest/issues/10441): [`ExceptionGroup`](../python/builtins/exceptions.md#ExceptionGroup "(python에서)")이 일치하는 예외를 포함하는지 테스트하는 단언 헬퍼 [`ExceptionInfo.group_contains()`](reference/reference.md#pytest.ExceptionInfo.group_contains "pytest.ExceptionInfo.group_contains")를 추가했습니다.

  예제는 [기대하는 예외 그룹 검증](how-to/assert.md#assert-matching-exception-groups)를 참고하세요.
- [#11227](https://github.com/pytest-dev/pytest/issues/11227): [`pytest.raises()`](reference/reference.md#pytest.raises "pytest.raises")의 `match` 인수가 `PEP-678 <https://peps.python.org/pep-0678/>` `__notes__`와 일치할 수 있게 합니다.

#### 사용자 정의 디렉터리 수집기

- [#7777](https://github.com/pytest-dev/pytest/issues/7777): [`pytest.Session`](reference/reference.md#pytest.Session "pytest.Session"), [`pytest.Dir`](reference/reference.md#pytest.Dir "pytest.Dir"), [`pytest.Package`](reference/reference.md#pytest.Package "pytest.Package")처럼 파일 시스템을 순회하는 수집기 노드가 하위 디렉터리에 대한 수집기 노드를 만들기 위해 호출하는 새 훅 [`pytest_collect_directory`](reference/reference.md#std-hook-pytest_collect_directory)를 추가했습니다. 이 훅은 [`pytest.Directory`](reference/reference.md#pytest.Directory "pytest.Directory")의 서브클래스를 반환해야 합니다. 이 훅을 통해 플러그인이 [디렉터리 수집을 사용자 정의](example/customdirectory.md#custom-directory-collectors)할 수 있습니다.

#### “새 스타일” 훅 래퍼

- [#11122](https://github.com/pytest-dev/pytest/issues/11122): pytest는 이제 내부적으로 pluggy 1.2.0부터 사용할 수 있는 “새 스타일” 훅 래퍼를 사용합니다. 자세한 내용은 [pluggy의 1.2.0 변경 이력](https://pluggy.readthedocs.io/en/latest/changelog.html#pluggy-1-2-0-2023-06-21)과 [업데이트된 문서](how-to/writing_hook_functions.md#hookwrapper)를 참고하세요.

  새 스타일 래퍼를 사용하려는 플러그인은 `pytest>=8`을 요구하는 경우 그렇게 할 수 있습니다.

#### 기타 개선

- [#11216](https://github.com/pytest-dev/pytest/issues/11216): 테스트가 [xunit 설정 픽스처](how-to/xunit_setup.md#classic-xunit) 안에서 건너뛰어지면 테스트 요약이 이제 픽스처 위치 대신 테스트 위치를 표시합니다.
- [#11314](https://github.com/pytest-dev/pytest/issues/11314): `--log-file` 옵션을 사용한 파일 로깅은 `--log-file-level`, `--log-file-format`, `--log-file-date-format`이 제공되지 않으면 각각 `--log-level`, `--log-format`, `--log-date-format`을 폴백으로 사용합니다.
- [#11610](https://github.com/pytest-dev/pytest/issues/11610): 주어진 [`logging.Filter`](../python/library/logging.md#logging.Filter "(python에서)") 객체를 [`caplog`](reference/reference.md#std-fixture-caplog) 픽스처에 추가하는 [`LogCaptureFixture.filtering()`](reference/reference.md#pytest.LogCaptureFixture.filtering "pytest.LogCaptureFixture.filtering") 컨텍스트 관리자를 추가했습니다.
- [#11447](https://github.com/pytest-dev/pytest/issues/11447): [`pytest.deprecated_call()`](reference/reference.md#pytest.deprecated_call "pytest.deprecated_call")이 이제 [`FutureWarning`](../python/builtins/exceptions.md#FutureWarning "(python에서)") 타입의 경고도 고려합니다.
- [#11600](https://github.com/pytest-dev/pytest/issues/11600): `False`를 기본값으로 사용하도록 [`pytest.mark.xfail`](reference/reference.md#pytest.mark.xfail "pytest.mark.xfail")의 `condition` 매개변수에 대한 문서와 타입 시그니처를 개선했습니다.
- [#7469](https://github.com/pytest-dev/pytest/issues/7469): [`FixtureDef`](reference/reference.md#pytest.FixtureDef "pytest.FixtureDef")를 이제 타이핑 목적으로 `pytest.FixtureDef`로 내보냅니다.
- [#11353](https://github.com/pytest-dev/pytest/issues/11353): [`PytestPluginManager`](reference/reference.md#pytest.PytestPluginManager "pytest.PytestPluginManager")에 타이핑을 추가했습니다.

### 버그 수정

- [#10701](https://github.com/pytest-dev/pytest/issues/10701): [`pytest.WarningsRecorder.pop()`](reference/reference.md#pytest.WarningsRecorder.pop "pytest.WarningsRecorder.pop")이 요청한 타입의 인스턴스인 첫 번째 경고가 아니라 리스트에서 가장 가깝게 일치하는 경고를 반환합니다.
- [#11255](https://github.com/pytest-dev/pytest/issues/11255): 패키지가 없는 상태에서 `parametrize(..., scope="package")`를 사용할 때의 크래시를 수정했습니다.
- [#11277](https://github.com/pytest-dev/pytest/issues/11277): 간접 매개변수에 대한 픽스처가 여러 개일 때, 매개변수 집합에 가장 좁은 범위의 픽스처 범위 대신 가장 높은 범위의 픽스처 범위가 선택되던 버그를 수정했습니다.
- [#11456](https://github.com/pytest-dev/pytest/issues/11456): 매개변수화된 테스트가 이제 각 입력에 주어진 ID가 고유하도록 *정말로* 보장합니다. 예를 들어 `a, a, a0`은 이제 이전의 (버그가 있던) `a0, a1, a0` 대신 `a1, a2, a0`이 됩니다. 이는 이전에 충돌하던 nodeid가 필연적으로 바뀐다는 뜻이며, 가독성을 위해 고유하지 않은 ID가 숫자로 끝나면 밑줄을 추가합니다.
- [#11563](https://github.com/pytest-dev/pytest/issues/11563): 같은 매개변수화 값으로 빈 문자열을 두 번 이상 사용할 때의 크래시를 수정했습니다.
- [#11712](https://github.com/pytest-dev/pytest/issues/11712): 빈 값을 무시하도록 `NO_COLOR`와 `FORCE_COLOR`의 처리를 수정했습니다.
- [#9036](https://github.com/pytest-dev/pytest/issues/9036): `pytest.warns`와 비슷한 함수들이 이제 `with` 블록 안에서 예외가 발생할 때도 경고를 캡처합니다.

### 문서 개선

- [#11011](https://github.com/pytest-dev/pytest/issues/11011): `caplog`를 사용할 때 테스트 중 루트 로거를 수정하는 것에 관한 경고를 추가했습니다.
- [#11065](https://github.com/pytest-dev/pytest/issues/11065): API 문서와 일관되도록 캐시 예제에서 `request.config` 대신 `pytestconfig`를 사용합니다.

### 사소한/내부 변경 사항

- [#11208](https://github.com/pytest-dev/pytest/issues/11208): (내부) `FixtureDef.cached_result` 타입이 변경되었습니다. 이제 세 번째 항목 `cached_result[2]`는 설정된 경우 예외 세 값 묶음(triplet)이 아니라 예외 인스턴스입니다.
- [#11218](https://github.com/pytest-dev/pytest/issues/11218): (이 항목은 pytest의 비공개 내부에 접근하여 `FixtureRequest` 객체를 인스턴스화하는 플러그인을 돕기 위한 것입니다.)

  [`FixtureRequest`](reference/reference.md#pytest.FixtureRequest "pytest.FixtureRequest")는 이제 직접 인스턴스화할 수 없는 추상 클래스입니다. 픽스처 함수의 `request` 픽스처에 대한 기존 `SubRequest` 서브클래스의 대응물로, 테스트 함수의 `request` 픽스처에 대한 `FixtureRequest`의 새 구체 서브클래스 `TopRequest`를 추가했습니다.
- [#11315](https://github.com/pytest-dev/pytest/issues/11315): [`pytester`](reference/reference.md#std-fixture-pytester) 픽스처가 이제 현재 작업 디렉터리를 관리하기 위해 [`monkeypatch`](reference/reference.md#std-fixture-monkeypatch) 픽스처를 사용합니다. `pytester`를 [`monkeypatch.undo()`](reference/reference.md#pytest.MonkeyPatch.undo "pytest.MonkeyPatch.undo")와 함께 사용하면 CWD가 복원될 수 있습니다. 대신 [`monkeypatch.context()`](reference/reference.md#pytest.MonkeyPatch.context "pytest.MonkeyPatch.context")를 사용하세요.
- [#11333](https://github.com/pytest-dev/pytest/issues/11333): `Config.ArgsSource.INVOCATION_DIR`의 철자를 바로잡았습니다. 이전 철자 `INCOVATION_DIR`은 별칭으로 남아 있습니다.
- [#11638](https://github.com/pytest-dev/pytest/issues/11638): 호출 환경에 `FORCE_COLOR`, `NO_COLOR`, `PY_COLORS`가 설정되어 있어도 올바르게 통과하도록 자체 테스트를 수정했습니다.

## pytest 7.4.4 (2023-12-31)

### 버그 수정

- [#11140](https://github.com/pytest-dev/pytest/issues/11140): Python>=3.8에서 파일 맨 위의 문자열이 아닌 상수가 docstring으로 감지되던 문제를 수정합니다.
- [#11572](https://github.com/pytest-dev/pytest/issues/11572): [오류 처리기(Fault Handler)](how-to/failures.md#faulthandler)가 해체될 때 [`sys.stderr`](../python/library/sys.md#sys.stderr "(python에서)")와 [`sys.__stderr__`](../python/library/sys.md#sys.__stderr__ "(python에서)")가 이미 닫혀 있을 수 있는 경계 사례를 처리합니다.
- [#11710](https://github.com/pytest-dev/pytest/issues/11710): 수집 오류의 트레이스백이 정리되지 않던 문제를 수정했습니다.
- [#7966](https://github.com/pytest-dev/pytest/issues/7966): `__iter__` 메서드에서 예외가 발생할 때 단언 재작성 메커니즘이 내던 도움이 되지 않는 오류 메시지를 제거했습니다. 이제 이들은 대신 이터러블이 아닌 것으로 취급됩니다.

### 문서 개선

- [#11091](https://github.com/pytest-dev/pytest/issues/11091): 하이픈이 있는 옵션을 가리키도록 문서를 업데이트했습니다. `--junitxml`을 `--junit-xml`로, `--collectonly`를 `--collect-only`로 대체했습니다.

## pytest 7.4.3 (2023-10-24)

### 버그 수정

- [#10447](https://github.com/pytest-dev/pytest/issues/10447): 기본 클래스 마커를 먼저 고려하도록 이제 마커를 mro의 역순으로 고려합니다. 이는 회귀를 해결합니다.
- [#11239](https://github.com/pytest-dev/pytest/issues/11239): 단언문의 `:=`가 관련 없는 테스트 케이스에 영향을 주던 문제를 수정했습니다.
- [#11439](https://github.com/pytest-dev/pytest/issues/11439): [오류 처리기(Fault Handler)](how-to/failures.md#faulthandler)가 해체될 때 [`sys.stderr`](../python/library/sys.md#sys.stderr "(python에서)")가 이미 닫혀 있을 수 있는 경계 사례를 처리했습니다.

## pytest 7.4.2 (2023-09-07)

### 버그 수정

- [#11237](https://github.com/pytest-dev/pytest/issues/11237): `functools.cached_property` 객체의 doctest 수집을 수정합니다.
- [#11306](https://github.com/pytest-dev/pytest/issues/11306): `--importmode=importlib`를 사용하면 일부 경우에 패키지의 `__init__.py` 파일이 두 번 이상 임포트되던 버그를 수정했습니다.
- [#11367](https://github.com/pytest-dev/pytest/issues/11367): 해체 중에 픽스처가 실패하면 JUnit XML 파일에 `user_properties`가 저장되지 않던 버그를 수정했습니다.
- [#11394](https://github.com/pytest-dev/pytest/issues/11394): 파일로 해석될 수 있는 긴 명령줄 인수를 파싱할 때의 크래시를 수정했습니다.

### 문서 개선

- [#11391](https://github.com/pytest-dev/pytest/issues/11391): pytest 플러그인 참조 페이지가 자동화되고 선별되지 않은 목록임을 더 잘 나타내도록 면책 문구를 개선했습니다.

## pytest 7.4.1 (2023-09-02)

### 버그 수정

- [#10337](https://github.com/pytest-dev/pytest/issues/10337): `--import-mode=importlib`가 생성한 가짜 중간 모듈이 하위 모듈을 부모 모듈의 어트리뷰트로 포함하지 않던 버그를 수정했습니다.
- [#10702](https://github.com/pytest-dev/pytest/issues/10702): 딕셔너리를 비교할 때 예상값이나 받은 값이 `None`인 경우 [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx")의 오류 단언 처리를 수정했습니다.
- [#10811](https://github.com/pytest-dev/pytest/issues/10811): `--import-mode=importlib`를 `--doctest-modules`와 함께 사용할 때 모듈이 두 번 이상 임포트되어 임포트 부작용이 있는 모듈에 문제를 일으키던 문제를 수정했습니다.

## pytest 7.4.0 (2023-06-23)

### 기능

- [#10901](https://github.com/pytest-dev/pytest/issues/10901): 예외에서 [`ExceptionInfo`](reference/reference.md#pytest.ExceptionInfo "pytest.ExceptionInfo")를 만드는 더 간단한 방법인 [`ExceptionInfo.from_exception()`](reference/reference.md#pytest.ExceptionInfo.from_exception "pytest.ExceptionInfo.from_exception")을 추가했습니다. 대부분의 용도에서 [`ExceptionInfo.from_exc_info()`](reference/reference.md#pytest.ExceptionInfo.from_exc_info "pytest.ExceptionInfo.from_exc_info")를 대체할 수 있습니다.

### 개선

- [#10872](https://github.com/pytest-dev/pytest/issues/10872): 테스트 로그 보고 어노테이션을 네임드 튜플로 업데이트하고 [`pytest_report_teststatus`](reference/reference.md#std-hook-pytest_report_teststatus) 훅 문서의 불일치를 수정했습니다.
- [#10907](https://github.com/pytest-dev/pytest/issues/10907): 표시할 예외 트레이스백이 (`__tracebackhide__`, 내부 프레임 등의 메커니즘에 의해) 완전히 걸러지면 이제 예외 문자열과 다음 메시지만 표시합니다:

  “All traceback entries are hidden. Pass `--full-trace` to see hidden and internal frames.”

  이전에는 숨겨져 있더라도 트레이스백의 마지막 프레임이 표시되었습니다.
- [#10940](https://github.com/pytest-dev/pytest/issues/10940): 진행률 출력을 위한 뚜렷한 여백을 남기면서 텍스트를 줄바꿈하여 `skip` 및 `xfail` 사유의 상세 출력(`-vv`)을 개선했습니다.

  이를 위한 헬퍼로 `TerminalReporter.wrap_write()`를 추가했습니다.
- [#10991](https://github.com/pytest-dev/pytest/issues/10991): `log-date-format` 같은 로그 형식 옵션에서 마이크로초를 출력하기 위한 `%f` 지시자 처리를 추가했습니다.
- [#11005](https://github.com/pytest-dev/pytest/issues/11005): 캐시 제공자의 경로 생성 및 쓰기 경고 메시지에 기반 예외를 추가했습니다.
- [#11013](https://github.com/pytest-dev/pytest/issues/11013): [`testpaths`](reference/reference.md#confval-testpaths)가 설정되어 있지만 glob으로 경로를 찾지 못했을 때의 경고를 추가했습니다. 이 경우 pytest는 현재 디렉터리에서 검색하는 것으로 폴백합니다.
- [#11043](https://github.com/pytest-dev/pytest/issues/11043): `--confcutdir`이 지정되지 않고 구성 파일도 없으면 conftest 컷오프 디렉터리(`--confcutdir`)를 이제 [rootdir](reference/customize.md#rootdir)로 설정합니다. 이전에는 그런 경우 파일 시스템의 루트 디렉터리까지 `conftest.py` 파일을 탐색했습니다. 이 변경으로 큰 영향을 받는다면 원하는 컷오프 디렉터리에 빈 구성 파일을 추가하거나 `--confcutdir`을 명시적으로 설정하는 것을 고려하세요.
- [#11081](https://github.com/pytest-dev/pytest/issues/11081): [`norecursedirs`](reference/reference.md#confval-norecursedirs) 검사를 이제 [`pytest_ignore_collect`](reference/reference.md#std-hook-pytest_ignore_collect) 구현에서 수행하므로 플러그인이 이에 영향을 줄 수 있습니다.

  이 버전으로 업데이트한 뒤 `norecursedirs` 설정이 적용되지 않는다면, 사용하는 conftest나 플러그인에 잘못된 `pytest_ignore_collect` 구현이 있다는 뜻입니다. 대부분의 경우 훅이 무시하고 싶지 않은 경로에 대해 `False`를 반환하며, 이는 처리를 끝내서 pytest 자체를 포함한 다른 플러그인이 그 경로를 무시하지 못하게 합니다. 해결책은 훅이 무시하고 싶지 않은 경로에 대해 `False` 대신 `None`을 반환하는 것입니다.
- [#8711](https://github.com/pytest-dev/pytest/issues/8711): `logging.disable(LEVEL)`을 통해 `level`이 전역적으로 비활성화되어 있었다면 [`caplog.set_level()`](reference/reference.md#pytest.LogCaptureFixture.set_level "pytest.LogCaptureFixture.set_level")과 [`caplog.at_level()`](reference/reference.md#pytest.LogCaptureFixture.at_level "pytest.LogCaptureFixture.at_level")이 요청한 `level`을 일시적으로 활성화합니다.

### 버그 수정

- [#10831](https://github.com/pytest-dev/pytest/issues/10831): 터미널 보고: `--tb=line` 모드로 실행할 때 `pytest.fail(pytrace=False)` 테스트가 `None`을 보고하던 버그를 수정했습니다.
- [#11068](https://github.com/pytest-dev/pytest/issues/11068): [Python이 아닌 테스트 파일](example/nonpython.md#non-python-tests)에 대한 `--last-failed`의 전체 파일 건너뛰기 기능(“skipped N files”)을 수정했습니다.
- [#11104](https://github.com/pytest-dev/pytest/issues/11104): (예를 들어 명령줄에 명시적 경로가 주어져) [`testpaths`](reference/reference.md#confval-testpaths)가 활용되지 않을 때도 최초 conftest를 로드할 때 고려되던 pytest 7.3.2의 회귀를 수정했습니다. 이제 `testpaths`는 사용 중일 때만 고려됩니다.
- [#1904](https://github.com/pytest-dev/pytest/issues/1904): `__tracebackhide__ = True`로 숨긴 트레이스백 항목이 연쇄 예외(”… the above exception …” 메시지 이후 부분)에서 여전히 표시되던 문제를 수정했습니다.
- [#7781](https://github.com/pytest-dev/pytest/issues/7781): `--debug`를 사용할 때 인코딩할 수 없는 텍스트를 로그 파일에 쓰는 문제를 수정합니다.

### 문서 개선

- [#9146](https://github.com/pytest-dev/pytest/issues/9146): [`caplog.set_level()`](reference/reference.md#pytest.LogCaptureFixture.set_level "pytest.LogCaptureFixture.set_level")의 문서를 개선했습니다.

### 사소한/내부 변경 사항

- [#11031](https://github.com/pytest-dev/pytest/issues/11031): `-c` CLI 플래그가 사용자 정의 구성 파일의 사용에 적용된다는 점을 명확히 하기 위해 이제 `--config-file`을 포함하도록 향상했습니다.

## pytest 7.3.2 (2023-06-10)

### 버그 수정

- [#10169](https://github.com/pytest-dev/pytest/issues/10169): 매우 긴 옵션 이름이 일부 시스템에서 pytest를 `OSError: [Errno 36] File name too long`으로 깨뜨릴 수 있던 버그를 수정합니다.
- [#10894](https://github.com/pytest-dev/pytest/issues/10894): Python 3.12 지원(작성 시점 기준 베타).
- [#10987](https://github.com/pytest-dev/pytest/issues/10987): 루트 `conftests`를 로드할 때 이제 [`testpaths`](reference/reference.md#confval-testpaths)를 따릅니다.
- [#10999](https://github.com/pytest-dev/pytest/issues/10999): `monkeypatch`의 `setitem`/`delitem` 타입 어노테이션이 이제 `TypedDict` 인수를 허용합니다.
- [#11028](https://github.com/pytest-dev/pytest/issues/11028): 바다코끼리 연산자로 할당한 변수를 나중에 함수 호출에서 사용할 수 없던 단언 재작성의 버그를 수정했습니다.
- [#11054](https://github.com/pytest-dev/pytest/issues/11054): 패키지(`__init__.py` 파일이 있는 디렉터리) 안의 파일에 대한 `--last-failed`의 “(skipped N files)” 기능을 수정했습니다.

## pytest 7.3.1 (2023-04-14)

### 개선

- [#10875](https://github.com/pytest-dev/pytest/issues/10875): Python 3.12 지원: `unittest` 테스트를 실행할 때의 `RuntimeError: TestResult has no addDuration method`를 수정했습니다.
- [#10890](https://github.com/pytest-dev/pytest/issues/10890): Python 3.12 지원: [`tmp_path`](reference/reference.md#std-fixture-tmp_path)를 사용할 때의 `shutil.rmtree(onerror=...)` 사용 중단 경고를 수정했습니다.

### 버그 수정

- [#10896](https://github.com/pytest-dev/pytest/issues/10896): [`tmp_path`](reference/reference.md#std-fixture-tmp_path) 및 새 [`tmp_path_retention_policy`](reference/reference.md#confval-tmp_path_retention_policy) 옵션과 관련된 성능 회귀를 수정했습니다.
- [#10903](https://github.com/pytest-dev/pytest/issues/10903): 모든 항목이 숨겨진 예외를 표시할 때 발생하는 크래시 `INTERNALERROR IndexError: list index out of range`를 수정합니다. 이는 버전 7.3.0에서 도입된 “연쇄 예외에 대해 `__tracebackhide__`를 올바르게 처리” 변경을 되돌립니다.

## pytest 7.3.0 (2023-04-08)

### 기능

- [#10525](https://github.com/pytest-dev/pytest/issues/10525): `@classmethod`로 데코레이트된 테스트 메서드를 이제 일반 메서드와 같은 규칙에 따라 테스트로 발견할 수 있습니다. 이로써 정적 메서드는 테스트로 발견되지만 클래스 메서드는 발견되지 않던 틈을 메웁니다.
- [#10755](https://github.com/pytest-dev/pytest/issues/10755): [`console_output_style`](reference/reference.md#confval-console_output_style)이 이제 캡처가 비활성화되어 있어도 진행률 출력을 강제로 사용하는 `progress-even-when-capture-no`를 지원합니다. 캡처가 성능에 큰 영향을 줄 수 있는 큰 테스트 스위트에서 유용합니다.
- [#7431](https://github.com/pytest-dev/pytest/issues/7431): 개별 로거를 비활성화하는 `--log-disable` CLI 옵션을 추가했습니다.
- [#8141](https://github.com/pytest-dev/pytest/issues/8141): [`tmp_path`](reference/reference.md#std-fixture-tmp_path) 픽스처가 생성한 디렉터리의 보관 방식을 제어하는 [`tmp_path_retention_count`](reference/reference.md#confval-tmp_path_retention_count)와 [`tmp_path_retention_policy`](reference/reference.md#confval-tmp_path_retention_policy) 구성 옵션을 추가했습니다.

### 개선

- [#10226](https://github.com/pytest-dev/pytest/issues/10226): 해체에서 여러 오류가 발생하면 이제 마지막 것을 제외한 모두를 버리는 대신 이들의 `ExceptionGroup`을 다시 발생시킵니다.
- [#10658](https://github.com/pytest-dev/pytest/issues/10658): `-p` 인수에 공백을 포함할 수 있게 합니다(예: `-pno:logging` 대신 `-p no:logging`). 주로 구성 파일의 `addopts` 섹션에서 유용합니다.
- [#10710](https://github.com/pytest-dev/pytest/issues/10710): `TestReport` 객체에 `start`와 `stop` 타임스탬프를 추가했습니다.
- [#10727](https://github.com/pytest-dev/pytest/issues/10727): 보고 헤더의 `rootdir`, `config file`, `testpaths`가 각각 별도의 줄을 갖도록 나눴습니다.
- [#10840](https://github.com/pytest-dev/pytest/issues/10840): pytest는 이제 병적인 위치 어트리뷰트가 있는 AST(예를 들어 `Hylang <https://github.com/hylang/hy>__`이 생성한 AST를 테스트하는 경우)에서 크래시하지 않습니다.
- [#6267](https://github.com/pytest-dev/pytest/issues/6267): 잘라내기 메시지가 숨겨진 텍스트보다 길어질 경우 테스트의 전체 출력을 더 이상 잘라내지 않습니다. 표시되는 줄 번호도 수정했습니다.

### 버그 수정

- [#10743](https://github.com/pytest-dev/pytest/issues/10743): 단언 표현식에 바다코끼리 연산자가 포함되어 있을 때 단언 재작성 메커니즘이 이제 올바르게 동작합니다.
- [#10765](https://github.com/pytest-dev/pytest/issues/10765): [`os.getuid()`](../python/library/os.md#os.getuid "(python에서)")가 없어 `emscripten` 플랫폼에서 [`tmp_path`](reference/reference.md#std-fixture-tmp_path) 픽스처가 항상 [`OSError`](../python/builtins/exceptions.md#OSError "(python에서)")를 발생시키던 문제를 수정했습니다.
- [#1904](https://github.com/pytest-dev/pytest/issues/1904): 연쇄 예외에 대해 `__tracebackhide__`를 올바르게 처리합니다. 참고: 이 변경은 버전 7.3.1에서 되돌려졌습니다.

### 문서 개선

- [#10782](https://github.com/pytest-dev/pytest/issues/10782): [좋은 통합 관행](explanation/goodpractices.md#goodpractices)의 최소 예제를 수정했습니다. `pip install -e .`가 성공적으로 실행되려면 `pyproject.toml`에 `version` 항목이 필요합니다.

### 사소한/내부 변경 사항

- [#10669](https://github.com/pytest-dev/pytest/issues/10669): pytest는 더 이상 [attrs](https://www.attrs.org/en/stable/) 패키지에 직접 의존하지 않습니다. pytest 팀은 모두 이 패키지를 매우 아끼며 오랜 협력과 지원에 대해 `attrs` 팀에 감사드리지만, 다운스트림 프로젝트에 도움이 되므로 `pytest`가 외부 의존성을 가능한 한 적게 갖는 것이 합리적입니다. 이를 염두에 두고 pytest의 제한적인 내부 사용을 표준 라이브러리의 `dataclasses`로 대체했습니다.

  다만 `attrs` 클래스에 대한 보기 좋은 diff는 계속 지원됩니다.

## pytest 7.2.2 (2023-03-03)

### 버그 수정

- [#10533](https://github.com/pytest-dev/pytest/issues/10533): `0.0` 값을 하나 이상 포함하는 딕셔너리에 대한 [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx") 처리를 수정했습니다.
- [#10592](https://github.com/pytest-dev/pytest/issues/10592): `--cache-show`와 `--help`를 동시에 전달할 때의 크래시를 수정했습니다.
- [#10597](https://github.com/pytest-dev/pytest/issues/10597): `teardown`이라는 이름의 픽스처 메서드가 `nose` 해체 단계의 일부로 호출되던 버그를 수정했습니다.
- [#10626](https://github.com/pytest-dev/pytest/issues/10626): `--fixtures`와 `--help`를 동시에 전달할 때의 크래시를 수정했습니다.
- [#10660](https://github.com/pytest-dev/pytest/issues/10660): 타입 검사기가 `pytest.raises(...) if ... else nullcontext()`를 ‘object’가 아니라 ‘ContextManager’로 좁힐 수 있도록 [`pytest.raises()`](reference/reference.md#pytest.raises "pytest.raises")가 ‘ContextManager’를 반환하게 수정했습니다.

### 문서 개선

- [#10690](https://github.com/pytest-dev/pytest/issues/10690): `CI`와 `BUILD_NUMBER` 환경 변수를 문서에 추가했습니다.
- [#10721](https://github.com/pytest-dev/pytest/issues/10721): Hatch를 사용하는 문서 예제에서 엔트리 포인트 선언을 수정했습니다.
- [#10753](https://github.com/pytest-dev/pytest/issues/10753): 테스트를 수집하지 않고 모듈의 나머지 부분도 실행하지 않는다는 점을 매우 분명히 하도록 모듈 수준 건너뛰기의 문구를 변경했습니다.

## pytest 7.2.1 (2023-01-13)

### 버그 수정

- [#10452](https://github.com/pytest-dev/pytest/issues/10452): Python 3.12에서의 ‘importlib.abc.TraversableResources’ 사용 중단 경고를 수정합니다.
- [#10457](https://github.com/pytest-dev/pytest/issues/10457): 테스트가 픽스처 안에서 건너뛰어지면 테스트 요약이 이제 픽스처 위치 대신 테스트 위치를 표시합니다.
- [#10506](https://github.com/pytest-dev/pytest/issues/10506): Windows에서 pytest가 때때로 파일 시스템 루트 디렉터리를 [rootdir](reference/customize.md#rootdir)로 사용하던 버그를 수정합니다.
- [#10607](https://github.com/pytest-dev/pytest/issues/10607): pytest 인스턴스 여러 개를 병렬로 실행할 때 발생할 수 있던, junitxml 보고서 생성 시의 경쟁 조건을 수정합니다.
- [#10641](https://github.com/pytest-dev/pytest/issues/10641): 여러 xdist 워커 노드가 stepwise 플러그인의 캐시를 동시에 업데이트하려고 할 때 발생할 수 있던, stepwise 플러그인 캐시 생성 또는 업데이트 시의 경쟁 조건을 수정합니다.

## pytest 7.2.0 (2022-10-23)

### 사용 중단

- [#10012](https://github.com/pytest-dev/pytest/issues/10012): `pytest.PytestUnhandledCoroutineWarning`을 사용 중단으로 변경합니다. pytest 8에서는 오류를 발생시킵니다.
- [#10396](https://github.com/pytest-dev/pytest/issues/10396): pytest가 더 이상 `py` 라이브러리에 의존하지 않습니다. `pytest`는 `py.error`와 `py.path` 모듈의 벤더링된 사본을 제공하지만 `py` 라이브러리가 설치되어 있으면 그것을 사용합니다. 다른 `py.*` 모듈이 필요하다면 사용 중단된 `py` 라이브러리를 별도로 계속 설치하세요. 그렇지 않으면 보통 의존성에서 제거할 수 있습니다.
- [#4562](https://github.com/pytest-dev/pytest/issues/4562): 어트리뷰트/마크를 사용한 훅 명세/구현 구성을 사용 중단합니다.

  대신 [`pytest.hookimpl()`](reference/reference.md#pytest.hookimpl "pytest.hookimpl")과 [`pytest.hookspec()`](reference/reference.md#pytest.hookspec "pytest.hookspec")을 사용하세요. 자세한 내용은 [문서](deprecations.md#legacy-path-hooks-deprecated)를 참고하세요.
- [#9886](https://github.com/pytest-dev/pytest/issues/9886): `nose`용으로 작성된 테스트를 실행하는 기능이 공식적으로 사용 중단되었습니다.

  여기에는 다음이 포함됩니다:

  - 일반 `setup` 및 `teardown` 함수와 메서드: `setup()`과 `teardown()`은 pytest 관용구가 아니라 `nose` 지원의 일부이므로 사용자에게 뜻밖일 수 있습니다.
  - [@with_setup](https://docs.pytest.org/en/stable/changelog/with-setup-nose.html) 데코레이터를 사용한 설정/해체.

  자세한 내용은 [사용 중단 문서](deprecations.md#nose-deprecation)를 참고하세요.
- [#7337](https://github.com/pytest-dev/pytest/issues/7337): 테스트 함수가 `None`이 아닌 것을 반환하면 이제 사용 중단 경고를 냅니다. 이는 `assert`를 사용하는 대신 `bool`을 반환하면(예: `return foo(a, b) == result`) 테스트가 통과하거나 실패할 것으로 기대하는 초보자의 흔한 실수를 방지합니다. 앞으로 테스트에서 `None`이 아닌 값을 반환하는 것을 오류로 만들 계획입니다.

### 기능

- [#9897](https://github.com/pytest-dev/pytest/issues/9897): `testpaths`에 셸 스타일 와일드카드 지원을 추가했습니다.

### 개선

- [#10218](https://github.com/pytest-dev/pytest/issues/10218): `@pytest.mark.parametrize()`(및 비슷한 함수)가 이제 인수 이름으로 `list[str]`과 `tuple[str, ...]`뿐만 아니라 모든 `Sequence[str]`을 받습니다.

  (그 자체가 `Sequence[str]`인 `str`은 이전과 마찬가지로 여전히 쉼표로 구분된 이름 목록으로 취급됩니다.)
- [#10381](https://github.com/pytest-dev/pytest/issues/10381): `--no-showlocals` 플래그를 추가했습니다. `addopts`를 통해 선언된 `--showlocals`를 재정의하기 위해 테스트에 직접 전달할 수 있습니다.
- [#3426](https://github.com/pytest-dev/pytest/issues/3426): 같은 문자열로 정규화되는 NFC와 NFD 형식의 문자열에 대한 단언 실패가 이제 문제를 자세히 설명하는 전용 오류 메시지를 가지며, 대신 utf-8 표현으로 표시됩니다.
- [#8508](https://github.com/pytest-dev/pytest/issues/8508): [`pytest.warns()`](reference/reference.md#pytest.warns "pytest.warns")를 통한 경고 일치에 여러 줄 표시를 도입하고, [`pytest.raises()`](reference/reference.md#pytest.raises "pytest.raises")가 반환하는 [`pytest.ExceptionInfo.match()`](reference/reference.md#pytest.ExceptionInfo.match "pytest.ExceptionInfo.match")의 일치 비교를 향상합니다.
- [#8646](https://github.com/pytest-dev/pytest/issues/8646): [`pytest.raises()`](reference/reference.md#pytest.raises "pytest.raises")를 개선합니다. 이전에는 빈 튜플을 전달하면 혼란스러운 오류가 났습니다. 이제 더 도움이 되는 메시지와 함께 즉시 예외를 발생시킵니다.
- [#9741](https://github.com/pytest-dev/pytest/issues/9741): Python 3.11에서 TOML을 파싱하는 데 표준 라이브러리의 [`tomllib`](../python/library/tomllib.md#module-tomllib "(python에서)")를 사용합니다.

  Python 3.11에서 `tomli`는 더 이상 의존성이 아닙니다.
- [#9742](https://github.com/pytest-dev/pytest/issues/9742): `-vv`를 사용하면 줄바꿈 문자를 이스케이프하지 않고 단언 메시지를 표시합니다.
- [#9823](https://github.com/pytest-dev/pytest/issues/9823): 주어진 파일에 대한 수집기를 찾지 못했을 때 표시되는 오류 메시지를 개선했습니다.
- [#9873](https://github.com/pytest-dev/pytest/issues/9873): 짧은 테스트 요약에 색상을 일부 추가했습니다.
- [#9883](https://github.com/pytest-dev/pytest/issues/9883): 모든 명령줄 옵션의 도움말 설명을 정규화합니다.
- [#9920](https://github.com/pytest-dev/pytest/issues/9920): CI 환경에서 실행할 때 `short test summary info`에 전체 크래시 메시지를 표시합니다.
- [#9987](https://github.com/pytest-dev/pytest/issues/9987): `pytest.ini`의 대안으로 `.pytest.ini`를 허용하여 숨김 구성 파일 지원을 추가했습니다.

### 버그 수정

- [#10150](https://github.com/pytest-dev/pytest/issues/10150): 캡처가 활성화되었을 때 [`sys.stdin`](../python/library/sys.md#sys.stdin "(python에서)")이 이제 파일류 객체에 기대되는 모든 메서드를 포함합니다.
- [#10382](https://github.com/pytest-dev/pytest/issues/10382): `raise unittest.SkipTest()`가 파일의 최상위에 나타날 때 pdb로 진입하지 않습니다.
- [#7792](https://github.com/pytest-dev/pytest/issues/7792): 테스트 클래스에서 마크가 이제 전체 MRO에 따라 상속됩니다. 이전에는 테스트 클래스가 둘 이상의 클래스를 상속하면 첫 번째 상위 클래스의 마크만 적용되었습니다.

  상위 클래스에서 마크를 상속할 때 이제 서브클래스의 마크가 MRO 순서로 상위 클래스의 마크보다 앞에 놓입니다. 이전에는 그 반대였습니다.

  상위 클래스에서 마크를 상속할 때 서브클래스의 `pytestmark` 어트리뷰트는 이제 서브클래스에 직접 적용된 마크만 포함합니다. 이전에는 상위 클래스의 마크도 포함했습니다. 이 어트리뷰트는 일반적으로 직접 접근해서는 안 되며, 대신 [`Node.iter_markers`](reference/reference.md#pytest.nodes.Node.iter_markers "_pytest.nodes.Node.iter_markers")를 사용하세요.
- [#9159](https://github.com/pytest-dev/pytest/issues/9159): `--tb=native` 이외의 표시 옵션을 사용할 때도 `ExceptionGroups`에서 네이티브 표시를 강제하여 내부 예외를 보여 줍니다. `ExceptionGroups`의 내부 예외에 대한 pytest 네이티브 표시를 완전히 구현하기 전의 임시 단계입니다.
- [#9877](https://github.com/pytest-dev/pytest/issues/9877): `caplog.clear()`를 호출한 뒤 `caplog.get_records(when)`이 최신의 올바른 데이터를 반환하도록 보장합니다.

### 문서 개선

- [#10344](https://github.com/pytest-dev/pytest/issues/10344): `setup.py` 대신 `pyproject.toml`을 사용하도록 플러그인 작성에 관한 정보를 업데이트합니다.
- [#9248](https://github.com/pytest-dev/pytest/issues/9248): 문서를 이제 Sphinx 5.x(이전 3.x에서 상향)를 사용해 빌드합니다.
- [#9291](https://github.com/pytest-dev/pytest/issues/9291): [`pytest.warns()`](reference/reference.md#pytest.warns "pytest.warns")가 [`DeprecationWarning`](../python/builtins/exceptions.md#DeprecationWarning "(python에서)")에 미치는 영향에 관한 문서를 업데이트합니다.

### 사소한/내부 변경 사항

- [#10313](https://github.com/pytest-dev/pytest/issues/10313): 타입 검사와 런타임 목적으로 `_pytest.doctest.DoctestItem`이 `pytest.DoctestItem`으로 내보내지게 했습니다. 순환 임포트를 피하도록 `_pytest.doctest`가 내부 API를 사용하게 했습니다.
- [#9906](https://github.com/pytest-dev/pytest/issues/9906): 타입 검사기의 관점에서 `_pytest.compat`이 `importlib_metadata`를 다시 내보내게 했습니다.
- [#9910](https://github.com/pytest-dev/pytest/issues/9910): `cacheprovider`의 기본 인코딩 경고(`EncodingWarning`)를 수정합니다
- [#9984](https://github.com/pytest-dev/pytest/issues/9984): 이미 해체된 픽스처에 접근하려고 할 때의 오류 메시지를 개선합니다. `getfixturevalue`를 호출하는 것이 좋지 않은 경우를 설명하는 문장을 docstring에 추가합니다.

## pytest 7.1.3 (2022-08-31)

### 버그 수정

- [#10060](https://github.com/pytest-dev/pytest/issues/10060): `--pdb`로 실행할 때 `unittest.skip`이나 `pytest.mark.skip`으로 *클래스*가 건너뛰어진 테스트에 대해 더 이상 `TestCase.tearDown`을 호출하지 않습니다.
- [#10190](https://github.com/pytest-dev/pytest/issues/10190): 설정이나 해체 오류 메시지의 잘못된 XML 문자를 이제 JUnit XML 보고서에서 올바르게 이스케이프합니다.
- [#10230](https://github.com/pytest-dev/pytest/issues/10230): [pip 21.3](https://pip.pypa.io/en/stable/news/#v21-3)에서 도입된 `pyproject.toml` 기반 편집 가능 빌드가 생성한 `.py` 파일을 무시합니다.
- [#3396](https://github.com/pytest-dev/pytest/issues/3396): doctest가 이제 `--import-mode` 플래그를 따릅니다.
- [#9514](https://github.com/pytest-dev/pytest/issues/9514): [#8073](https://github.com/pytest-dev/pytest/issues/8073)이 수정될 때까지의 임시방편으로 `FixtureRequest.param`에 `Any` 타입 어노테이션을 답니다.
- [#9791](https://github.com/pytest-dev/pytest/issues/9791): 잘 동작하는 것처럼 보이지만 올바르지 않아 일부 시스템에서 실패하던 `rewrite.py`의 경로 처리 코드를 수정했습니다.
- [#9917](https://github.com/pytest-dev/pytest/issues/9917): 튜플 비교에 사용할 때 [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx")의 문자열 표현을 수정했습니다.

### 문서 개선

- [#9937](https://github.com/pytest-dev/pytest/issues/9937): [`tmpdir`](reference/reference.md#std-fixture-tmpdir) 픽스처는 권장되지 않으며 [`tmp_path`](reference/reference.md#std-fixture-tmp_path)를 사용하는 것이 좋다고 명시합니다.

### 사소한/내부 변경 사항

- [#10114](https://github.com/pytest-dev/pytest/issues/10114): windows에서 [atomicwrites](https://github.com/untitaker/python-atomicwrites) 의존성을 `os.replace`로 대체합니다.

## pytest 7.1.2 (2022-04-23)

### 버그 수정

- [#9726](https://github.com/pytest-dev/pytest/issues/9726): [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx") 안의 불필요한 `numpy` 임포트를 제거했습니다.
- [#9820](https://github.com/pytest-dev/pytest/issues/9820): `InitVar`가 있는 `dataclasses`의 비교를 수정합니다.
- [#9869](https://github.com/pytest-dev/pytest/issues/9869): `NODE_CTOR_FSPATH_ARG` 사용 중단이 pytest가 아니라 사용자 코드를 가리키도록 `stacklevel`을 높입니다.
- [#9871](https://github.com/pytest-dev/pytest/issues/9871): 현재 사용자의 사용자 이름을 가져오려고 할 때 `temp_path` 픽스처가 내부 오류를 발생시킬 수 있던 기이한(그리고 다행히 드문) 버그를 수정합니다.

## pytest 7.1.1 (2022-03-17)

### 버그 수정

- [#9767](https://github.com/pytest-dev/pytest/issues/9767): 소스 트리 바깥(예: `site-packages` 디렉터리)의 일부 conftest.py 파일이 인식되지 않던 pytest 7.1.0의 회귀를 수정했습니다.

## pytest 7.1.0 (2022-03-13)

### 호환성을 깨는 변경 사항

- [#8838](https://github.com/pytest-dev/pytest/issues/8838): 정책에 따라, 6.X 계열에서 사용 중단된 다음 기능을 이제 제거했습니다:

  - `pytest._fillfuncargs` 함수.
  - `pytest_warning_captured` 훅 - 대신 `pytest_warning_recorded`를 사용하세요.
  - `-k -foobar` 문법 - 대신 `-k 'not foobar'`를 사용하세요.
  - `-k foobar:` 문법.
  - `pytest.collect` 모듈 - `pytest`에서 직접 임포트하세요.

  자세한 내용은 문서의 [사용 중단 및 제거](https://docs.pytest.org/en/latest/deprecations.html)를 참고하세요.
- [#9437](https://github.com/pytest-dev/pytest/issues/9437): 2021-12-23에 [수명이 종료된](https://devguide.python.org/#status-of-python-branches) Python 3.6 지원을 중단했습니다.

### 개선

- [#5192](https://github.com/pytest-dev/pytest/issues/5192): `-v`가 오히려 더 적은 정보를 표시하던 일부 데이터 타입의 테스트 출력을 수정했습니다.

  또한 시퀀스의 diff를 표시할 때 `-q`가 예상되는 diff 대신 전체 diff를 만들었습니다.
- [#9362](https://github.com/pytest-dev/pytest/issues/9362): `attrs`나 `dataclasses`에서 기본 `__eq__`가 재정의된 것이 감지되면 pytest가 이제 특수한 단언 서식화를 피합니다.
- [#9536](https://github.com/pytest-dev/pytest/issues/9536): 명령줄에 `-vv`가 주어지면 건너뛰기와 xfail 사유를 터미널 너비에 맞춰 잘라내는 대신 전부 표시합니다.
- [#9644](https://github.com/pytest-dev/pytest/issues/9644): [`tracemalloc`](../python/library/tracemalloc.md#module-tracemalloc "(python에서)")을 활성화하면 이제 Python이 [`ResourceWarning`](../python/builtins/exceptions.md#ResourceWarning "(python에서)")을 발생시키게 한 리소스의 위치에 관한 더 많은 정보를 얻을 수 있습니다.

  자세한 내용은 [자원 경고](how-to/capture-warnings.md#resource-warnings)를 참고하세요.
- [#9678](https://github.com/pytest-dev/pytest/issues/9678): `@pytest.mark.parametrize`의 `ids` 인수로 이제 더 많은 타입을 받습니다. 이전에는 `str`, `float`, `int`, `bool`만 받았지만 이제 `bytes`, `complex`, `re.Pattern`, `Enum`, 그리고 `__name__`이 있는 모든 것도 받습니다.
- [#9692](https://github.com/pytest-dev/pytest/issues/9692): [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx")가 이제 순서 없는 시퀀스(예: [`set`](../python/builtins/stdtypes.md#set "(python에서)"))가 주어지면 [`TypeError`](../python/builtins/exceptions.md#TypeError "(python에서)")를 발생시킵니다.

  이는 `__iter__`와 `__len__`만 구현하는 사용자 정의 클래스가 순서를 보장하지 않으므로 더 이상 지원되지 않는다는 뜻입니다.

### 버그 수정

- [#8242](https://github.com/pytest-dev/pytest/issues/8242): pytest 수집 단계에서 테스트 수집을 건너뛰기 위해 [`unittest.SkipTest`](../python/library/unittest.md#unittest.SkipTest "(python에서)")를 발생시키는 것에 대한 사용 중단을 되돌렸습니다. 이는 이제 다시 지원되는 기능입니다.
- [#9493](https://github.com/pytest-dev/pytest/issues/9493): conftest 경로에서 심볼릭 링크 구성 요소를 더 이상 해석하지 않습니다. 즉 심볼릭 링크를 사용해 conftest가 수집 트리에 두 번 나타나면 두 번 실행됩니다. 예를 들어 다음이 주어졌을 때

  > tests/real/conftest.py
  > tests/real/test_it.py
  > tests/link -> tests/real

  `pytest tests`를 실행하면 이제 conftest를 한 번은 `tests/real/conftest.py`로, 한 번은 `tests/link/conftest.py`로 두 번 임포트합니다. 이는 pytest 6.0에서 테스트 수집 자체에 이루어진 비슷한 변경과 일치시키기 위한 수정입니다(자세한 내용은 [#6523](https://github.com/pytest-dev/pytest/pull/6523) 참고).
- [#9626](https://github.com/pytest-dev/pytest/issues/9626): 오류나 건너뛴 모듈이 있을 때 터미널 수집 요약에서 선택된 테스트 수를 수정했습니다.

  수집 시 오류나 건너뛴 모듈이 있으면 pytest가 선택된 수에서 이들을 잘못 뺐습니다.
- [#9645](https://github.com/pytest-dev/pytest/issues/9645): `--import-mode=importlib`를 [`PYTHONPATH`](../python/using/cmdline.md#envvar-PYTHONPATH "(python에서)")나 [`pythonpath`](reference/reference.md#confval-pythonpath)와 함께 사용하면 테스트 스위트에서 임포트 오류가 발생하던 회귀를 수정했습니다.
- [#9708](https://github.com/pytest-dev/pytest/issues/9708): [`pytester`](reference/reference.md#std-fixture-pytester)가 이제 내부적으로 [`monkeypatch`](reference/reference.md#std-fixture-monkeypatch) 픽스처를 만드는 대신 요청합니다. 이는 pytest 환경 변수가 관련된 테스트의 일부 문제를 해결합니다.
- [#9730](https://github.com/pytest-dev/pytest/issues/9730): 잘못된 형식의 `pyproject.toml` 파일이 이제 더 명확한 오류 메시지를 냅니다.

## pytest 7.0.1 (2022-02-11)

### 버그 수정

- [#9608](https://github.com/pytest-dev/pytest/issues/9608): Python 3.9에서 `importlib.readers`의 잘못된 임포트를 수정합니다.
- [#9610](https://github.com/pytest-dev/pytest/issues/9610): `UnitTestFunction.obj`가 바운드 메서드가 아니라 언바운드 메서드를 반환하도록 복원합니다. 기본이 아닌 `__init__`이 있는 unittest TestCase에서 해체가 실패할 때의 크래시를 수정합니다. pytest 7.0.0에서 발생한 회귀입니다.
- [#9636](https://github.com/pytest-dev/pytest/issues/9636): `pythonpath` 플러그인의 이름을 `python_path`로 바꿨습니다. 이는 `pytest-pythonpath` 플러그인과의 충돌을 피합니다.
- [#9642](https://github.com/pytest-dev/pytest/issues/9642): 매개변수화 부분에 `::`가 있는 ID로 테스트를 실행할 때의 문제를 수정합니다.
- [#9643](https://github.com/pytest-dev/pytest/issues/9643): [표준 경고 필터](how-to/capture-warnings.md#warnings)를 사용해 필터링할 수 있도록 [`Item`](reference/reference.md#pytest.Item "pytest.Item")과 [`Collector`](reference/reference.md#pytest.Collector "pytest.Collector")가 관련된 다이아몬드 상속에 관한 [`PytestWarning`](reference/reference.md#pytest.PytestWarning "pytest.PytestWarning") 발생을 늦춥니다.

## pytest 7.0.0 (2022-02-03)

(**이 릴리스의 전체 변경 사항은 아래의 7.0.0rc1 항목도 함께 참고하세요**)

### 사용 중단

- [#9488](https://github.com/pytest-dev/pytest/issues/9488): [`pytest.Item`](reference/reference.md#pytest.Item "pytest.Item") 같은 노드의 사용자 정의 서브클래스가 `__init__` 메서드를 재정의한다면 `**kwargs`를 받아야 합니다. 자세한 내용은 [사용자 지정 Node 하위 클래스의 생성자는 **kwargs를 받아야 함](deprecations.md#uncooperative-constructors-deprecated)를 참고하세요.

  pytest가 전달할 것으로 예상한 인수에 충돌이 있을 때만 사용 중단 경고를 냅니다. 이 사용 중단은 이미 pytest 7.0.0rc1의 일부였지만 문서화되지 않았습니다.

### 버그 수정

- [#9355](https://github.com/pytest-dev/pytest/issues/9355): Python 3.8 이상에서 assert를 사용할 때 오류 메시지가 함수 데코레이터를 출력하던 문제를 수정했습니다.
- [#9396](https://github.com/pytest-dev/pytest/issues/9396): [`pytest_cmdline_main`](reference/reference.md#std-hook-pytest_cmdline_main) 훅 중에 `pytest.Config.inifile`을 사용할 수 있도록 보장합니다(`7.0.0rc1`의 회귀).

### 문서 개선

- [#9404](https://github.com/pytest-dev/pytest/issues/9404): 사용 중단에 앞서 `pytest.warns(None)`의 흔한 오용에 대한 대안을 설명하는 문서를 추가했습니다.
- [#9505](https://github.com/pytest-dev/pytest/issues/9505): 구성 파일의 위치를 명확히 합니다. 혼란을 피하기 위해 구성 파일이 저장소의 루트에 있다고 문서에서 언급합니다.

### 사소한/내부 변경 사항

- [#9521](https://github.com/pytest-dev/pytest/issues/9521): 단언 재작성 경로에 테스트 커버리지를 추가합니다.

## pytest 7.0.0rc1 (2021-12-06)

### 호환성을 깨는 변경 사항

- [#7259](https://github.com/pytest-dev/pytest/issues/7259): [Node.reportinfo()](example/nonpython.md#non-python-tests) 함수의 첫 번째 반환값 타입을 `py.path.local | str`에서 `os.PathLike[str] | str`로 확장했습니다.

  `reportinfo()`를 언급하는 대부분의 플러그인은 사용자 정의 [`pytest.Item`](reference/reference.md#pytest.Item "pytest.Item") 구현의 일부로 이를 정의할 뿐입니다. `py.path.local`은 `os.PathLike[str]`이므로 이러한 플러그인은 영향을 받지 않습니다.

  `reportinfo()`를 호출하고 첫 번째 반환값을 `py.path.local`로 다루는 플러그인과 사용자는 `py.path.local(fspath)`를 호출하도록 조정해야 합니다. 다만 가능하면 레거시 `py.path.local`을 피하고 `pathlib.Path`를 사용하거나, 대신 `item.location` 또는 `item.path`를 사용하세요.

  참고: pytest는 이 변경에 대해 사용 중단 기간을 제공할 수 없었습니다.
- [#8246](https://github.com/pytest-dev/pytest/issues/8246): `--version`이 이제 버전 정보를 `stderr`가 아니라 `stdout`에 씁니다.
- [#8592](https://github.com/pytest-dev/pytest/issues/8592): 사용 중단에 이어 `pytest_cmdline_preparse` 훅을 제거했습니다. 자세한 내용은 [사용 중단 안내](deprecations.md#cmdline-preparse-deprecated)를 참고하세요.
- [#8733](https://github.com/pytest-dev/pytest/issues/8733): [pyreadline](https://github.com/pyreadline/pyreadline)이 `--pdb`와 동작하게 하던 우회 방법을 제거합니다.

  이 우회 방법은 2015년에 [#1281](https://github.com/pytest-dev/pytest/pull/1281)에서 도입되었지만, 그 이후 [pyreadline은 유지보수가 중단된 것으로 보이고](https://github.com/pyreadline/pyreadline/issues/58), [경고를 발생시키고 있으며](https://github.com/pytest-dev/pytest/issues/8847), Python 3.10에서는 동작하지 않게 됩니다.
- [#9061](https://github.com/pytest-dev/pytest/issues/9061): 불리언 컨텍스트에서 [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx")를 사용하면 이제 올바른 사용법을 알려 주는 오류를 발생시킵니다.

  사용자가 실수로 `pytest.approx`를 다음과 같이 사용하는 일이 흔한 것으로 보입니다:

  ```python
  assert pytest.approx(actual, expected)
  ```

  올바른 사용법은 다음과 같습니다:

  ```python
  assert actual == pytest.approx(expected)
  ```

  새 오류 메시지는 이러한 실수를 잡는 데 도움이 됩니다.
- [#9277](https://github.com/pytest-dev/pytest/issues/9277): `pytest.Instance` 수집기 타입을 제거했습니다. `pytest.Instance`나 `_pytest.python.Instance`를 임포트하면 더미 타입을 반환하고 사용 중단 경고를 냅니다. 자세한 내용은 [pytest.Instance 수집기](deprecations.md#instance-collector-deprecation)을 참고하세요.
- [#9308](https://github.com/pytest-dev/pytest/issues/9308): **PytestRemovedIn7Warning 사용 중단 경고가 이제 기본적으로 오류입니다.**

  사용 중단된 기능을 가능한 한 혼란 없이 제거하려는 계획에 따라, `PytestRemovedIn7Warning` 타입의 모든 경고는 이제 기본적으로 경고 메시지 대신 오류를 냅니다.

  **영향을 받는 기능은 pytest 7.1에서 실제로 제거됩니다**. 기존 코드를 업데이트하는 방법은 문서의 [사용 중단과 제거](deprecations.md#deprecations) 절을 참고하세요.

  pytest `7.0.X` 계열에서는 임시방편으로 `pytest.ini` 파일에 다음을 추가하여 오류를 다시 경고로 바꿀 수 있습니다:

  ```ini
  [pytest]
  filterwarnings =
      ignore::pytest.PytestRemovedIn7Warning
  ```

  그러나 이 방법은 pytest `7.1`이 릴리스되면 더 이상 동작하지 않습니다.

  특정 기능의 제거에 대해 **우려되는 점이 있다면** [#9308](https://github.com/pytest-dev/pytest/issues/9308)에 댓글을 남겨 주세요.

### 사용 중단

- [#7259](https://github.com/pytest-dev/pytest/issues/7259): 훅의 `py.path.local` 인수가 사용 중단되었습니다. 전체 내용은 [사용 중단 안내](deprecations.md#legacy-path-hooks-deprecated)를 참고하세요.

  Node 생성자의 `py.path.local` 인수가 사용 중단되었습니다. 전체 내용은 [사용 중단 안내](deprecations.md#node-ctor-fspath-deprecation)를 참고하세요.

  참고

  [`Node`](reference/reference.md#pytest.nodes.Node "_pytest.nodes.Node") 인수와 어트리뷰트의 이름(새 어트리뷰트가 `path`)은 훅의 경우(이전 인수가 `path`)와 **정반대**입니다.

  이는 역사적인 이유로 생긴 아쉬운 결과이며, [py](https://pypi.org/project/py) 의존성을 서서히 제거해 나가면서 향후 버전에서 해결될 것입니다(더 자세한 논의는 [#9283](https://github.com/pytest-dev/pytest/issues/9283) 참고).
- [#7469](https://github.com/pytest-dev/pytest/issues/7469): 다음 클래스를 직접 생성하는 것은 이제 사용 중단되었습니다:

  - `_pytest.mark.structures.Mark`
  - `_pytest.mark.structures.MarkDecorator`
  - `_pytest.mark.structures.MarkGenerator`
  - `_pytest.python.Metafunc`
  - `_pytest.runner.CallInfo`
  - `_pytest._code.ExceptionInfo`
  - `_pytest.config.argparsing.Parser`
  - `_pytest.config.argparsing.OptionGroup`
  - `_pytest.pytester.HookRecorder`

  이 생성자들은 항상 비공개로 간주되었지만 이제 사용 중단 경고를 발생시키며, pytest 8에서는 완전한 오류가 될 수 있습니다.
- [#8242](https://github.com/pytest-dev/pytest/issues/8242): pytest 수집 단계에서 테스트 수집을 건너뛰기 위해 [`unittest.SkipTest`](../python/library/unittest.md#unittest.SkipTest "(python에서)")를 발생시키는 것은 사용 중단되었습니다. 대신 [`pytest.skip()`](reference/reference.md#pytest.skip "pytest.skip")을 사용하세요.

  참고: 이 사용 중단은 테스트 수집 중에 [`unittest.SkipTest`](../python/library/unittest.md#unittest.SkipTest "(python에서)")를 사용하는 경우에만 관련됩니다. 아마 그렇게 하고 있지는 않을 것입니다. unittest 테스트 케이스에서 [`unittest.SkipTest`](../python/library/unittest.md#unittest.SkipTest "(python에서)") / [`unittest.TestCase.skipTest()`](../python/library/unittest.md#unittest.TestCase.skipTest "(python에서)") / [`unittest.skip()`](../python/library/unittest.md#unittest.skip "(python에서)")을 일반적으로 사용하는 것은 완전히 지원됩니다.

  참고

  이 사용 중단은 pytest 7.1.0에서 되돌려졌습니다.
- [#8315](https://github.com/pytest-dev/pytest/issues/8315): [`Parser.addoption`](reference/reference.md#pytest.Parser.addoption "pytest.Parser.addoption")의 여러 동작이 이제 pytest 8에서 제거될 예정입니다(pytest 2.4.0부터 사용 중단):

  - `parser.addoption(..., help=".. %default ..")` - 대신 `%(default)s`를 사용하세요.
  - `parser.addoption(..., type="int/string/float/complex")` - 대신 `type=int` 등을 사용하세요.
- [#8447](https://github.com/pytest-dev/pytest/issues/8447): [`Item`](reference/reference.md#pytest.Item "pytest.Item")이면서 [`Collector`](reference/reference.md#pytest.Collector "pytest.Collector")(예: [`File`](reference/reference.md#pytest.File "pytest.File"))이기도 한 사용자 정의 pytest 노드 타입을 정의하면 이제 경고를 냅니다. 이는 제대로 지원된 적이 없으며 디버그하기 어려운 오류를 일으킵니다.

  전체 내용은 [사용 중단 안내](deprecations.md#diamond-inheritance-deprecated)를 참고하세요.
- [#8592](https://github.com/pytest-dev/pytest/issues/8592): `pytest_cmdline_preparse`가 공식적으로 사용 중단되었습니다. 향후 릴리스에서 제거됩니다. 대신 [`pytest_load_initial_conftests`](reference/reference.md#std-hook-pytest_load_initial_conftests)를 사용하세요.

  전체 내용은 [사용 중단 안내](deprecations.md#cmdline-preparse-deprecated)를 참고하세요.
- [#8645](https://github.com/pytest-dev/pytest/issues/8645): [`pytest.warns(None)`](reference/reference.md#pytest.warns "pytest.warns")이 이제 사용 중단되었습니다. 많은 사람이 “이 코드는 경고를 내지 않는다”는 뜻으로 사용했지만, 실제로는 `pytest.warns()`나 `pytest.warns(Warning)`처럼 코드가 어떤 타입이든 경고를 하나 이상 내는지 확인하는 효과가 있었기 때문입니다.
- [#8948](https://github.com/pytest-dev/pytest/issues/8948): [`pytest.skip(msg=...)`](reference/reference.md#pytest.skip "pytest.skip"), [`pytest.fail(msg=...)`](reference/reference.md#pytest.fail "pytest.fail"), [`pytest.exit(msg=...)`](reference/reference.md#pytest.exit "pytest.exit") 시그니처가 이제 `msg` 대신 `reason` 인수를 받습니다. `msg`를 사용해도 여전히 동작하지만 사용 중단되었으며 향후 릴리스에서 제거됩니다.

  이는 둘 다 `reason`을 인수로 받는 [`pytest.mark.skip`](reference/reference.md#pytest.mark.skip "pytest.mark.skip") 및 [`pytest.mark.xfail`](reference/reference.md#pytest.mark.xfail "pytest.mark.xfail")과의 일관성을 위해 변경되었습니다.
- [#8174](https://github.com/pytest-dev/pytest/issues/8174): [`pytest.ExceptionInfo.traceback`](reference/reference.md#pytest.ExceptionInfo.traceback "pytest.ExceptionInfo.traceback")을 통해 도달할 수 있는 타입에 다음과 같은 변경이 이루어졌습니다:

  - `_pytest.code.Code`의 `path` 프로퍼티가 `py.path.local` 대신 `Path`를 반환합니다.
  - `_pytest.code.TracebackEntry`의 `path` 프로퍼티가 `py.path.local` 대신 `Path`를 반환합니다.

  이 변경에는 사용 중단 기간이 없었습니다(죄송합니다!).

### 기능

- [#5196](https://github.com/pytest-dev/pytest/issues/5196): 이제 더 많은 경우에 테스트가 정의 순서대로 정렬됩니다.

  클래스 계층 구조에서 기본 클래스의 테스트가 이제 서브클래스에 정의된 테스트보다 일관되게 앞에 정렬됩니다(MRO 역순).
- [#7132](https://github.com/pytest-dev/pytest/issues/7132): 사용자가 사용되는 pygments 테마를 사용자 정의할 수 있도록 두 환경 변수 [`PYTEST_THEME`](reference/reference.md#envvar-PYTEST_THEME)과 [`PYTEST_THEME_MODE`](reference/reference.md#envvar-PYTEST_THEME_MODE)를 추가했습니다.
- [#7259](https://github.com/pytest-dev/pytest/issues/7259): 기존 `cache.makedir()`과 비슷하지만 레거시 `py.path.local` 대신 [`pathlib.Path`](../python/library/pathlib.md#pathlib.Path "(python에서)")를 반환하는 [`cache.mkdir()`](reference/reference.md#pytest.Cache.mkdir "pytest.Cache.mkdir")을 추가했습니다.

  `parser.addini("mypaths", "my paths", type="paths")`처럼 사용하는 `paths` 타입을 [`parser.addini()`](reference/reference.md#pytest.Parser.addini "pytest.Parser.addini")에 추가했습니다. 기존 `pathlist`와 비슷하지만 레거시 `py.path.local` 대신 [`pathlib.Path`](../python/library/pathlib.md#pathlib.Path "(python에서)")의 리스트를 반환합니다.
- [#7469](https://github.com/pytest-dev/pytest/issues/7469): 타입 어노테이션에 사용할 수 있도록 pytest API에서 사용하는 객체의 타입을 이제 내보냅니다.

  새로 내보내는 타입은 다음과 같습니다:

  - [`Config`](reference/reference.md#pytest.Config "pytest.Config")에 대한 `pytest.Config`.
  - [`마크`](reference/reference.md#pytest.Mark "pytest.Mark")에 대한 `pytest.Mark`.
  - [`마크 데코레이터`](reference/reference.md#pytest.MarkDecorator "pytest.MarkDecorator")에 대한 `pytest.MarkDecorator`.
  - [`pytest.mark`](reference/reference.md#pytest.MarkGenerator "pytest.MarkGenerator") 싱글턴에 대한 `pytest.MarkGenerator`.
  - [`pytest_generate_tests`](reference/reference.md#std-hook-pytest_generate_tests) 훅의 [`metafunc`](reference/reference.md#pytest.MarkGenerator "pytest.MarkGenerator") 인수에 대한 `pytest.Metafunc`.
  - 여러 훅에 전달되는 [`CallInfo`](reference/reference.md#pytest.CallInfo "pytest.CallInfo") 타입에 대한 `pytest.CallInfo`.
  - [`PytestPluginManager`](reference/reference.md#pytest.PytestPluginManager "pytest.PytestPluginManager")에 대한 `pytest.PytestPluginManager`.
  - [`pytest.raises()`](reference/reference.md#pytest.raises "pytest.raises")가 반환하고 여러 훅에 전달되는 [`ExceptionInfo`](reference/reference.md#pytest.ExceptionInfo "pytest.ExceptionInfo") 타입에 대한 `pytest.ExceptionInfo`.
  - [`pytest_addoption`](reference/reference.md#std-hook-pytest_addoption) 훅에 전달되는 [`Parser`](reference/reference.md#pytest.Parser "pytest.Parser") 타입에 대한 `pytest.Parser`.
  - [`parser.addgroup`](reference/reference.md#pytest.Parser.getgroup "pytest.Parser.getgroup") 메서드가 반환하는 [`OptionGroup`](reference/reference.md#pytest.OptionGroup "pytest.OptionGroup") 타입에 대한 `pytest.OptionGroup`.
  - [`Pytester`](reference/reference.md#pytest.Pytester "pytest.Pytester")가 반환하는 [`HookRecorder`](reference/reference.md#pytest.HookRecorder "pytest.HookRecorder") 타입에 대한 `pytest.HookRecorder`.
  - [`HookRecorder`](reference/reference.md#pytest.HookRecorder "pytest.HookRecorder")가 반환하는 [`RecordedHookCall`](reference/reference.md#pytest.HookRecorder "pytest.HookRecorder") 타입에 대한 `pytest.RecordedHookCall`.
  - [`Pytester`](reference/reference.md#pytest.Pytester "pytest.Pytester")가 반환하는 [`RunResult`](reference/reference.md#pytest.RunResult "pytest.RunResult") 타입에 대한 `pytest.RunResult`.
  - [`RunResult`](reference/reference.md#pytest.RunResult "pytest.RunResult") 등에서 사용하는 [`LineMatcher`](reference/reference.md#pytest.LineMatcher "pytest.LineMatcher") 타입에 대한 `pytest.LineMatcher`.
  - 여러 훅에서 사용하는 [`TestReport`](reference/reference.md#pytest.TestReport "pytest.TestReport") 타입에 대한 `pytest.TestReport`.
  - 여러 훅에서 사용하는 [`CollectReport`](reference/reference.md#pytest.CollectReport "pytest.CollectReport") 타입에 대한 `pytest.CollectReport`.

  이들 대부분을 직접 생성하는 것은 지원되지 않으며, 타입 어노테이션에 사용하기 위한 것일 뿐입니다. 직접 생성하면 사용 중단 경고를 내며, pytest 8.0에서 하드 오류가 될 수 있습니다.

  이들을 상속하는 것도 지원되지 않습니다. 현재 런타임에 강제되지는 않지만 mypy 같은 타입 검사기가 감지합니다.
- [#7856](https://github.com/pytest-dev/pytest/issues/7856): [–import-mode=importlib](explanation/pythonpath.md#import-modes)가 이제 [`pickle`](../python/library/pickle.md#module-pickle "(python에서)")과 [`dataclasses`](../python/library/dataclasses.md#module-dataclasses "(python에서)")처럼 모듈이 [`sys.modules`](../python/library/sys.md#sys.modules "(python에서)")에 있는 것에 의존하는 기능과 함께 동작합니다.
- [#8144](https://github.com/pytest-dev/pytest/issues/8144): 다음 훅이 이제 기존 `py.path.local` 인수와 동등한 추가 `pathlib.Path` 인수를 받습니다:

  - [`pytest_ignore_collect`](reference/reference.md#std-hook-pytest_ignore_collect) - `collection_path` 매개변수(기존 `path` 매개변수와 동등).
  - [`pytest_collect_file`](reference/reference.md#std-hook-pytest_collect_file) - `file_path` 매개변수(기존 `path` 매개변수와 동등).
  - [`pytest_pycollect_makemodule`](reference/reference.md#std-hook-pytest_pycollect_makemodule) - `module_path` 매개변수(기존 `path` 매개변수와 동등).
  - [`pytest_report_header`](reference/reference.md#std-hook-pytest_report_header) - `start_path` 매개변수(기존 `startdir` 매개변수와 동등).
  - [`pytest_report_collectionfinish`](reference/reference.md#std-hook-pytest_report_collectionfinish) - `start_path` 매개변수(기존 `startdir` 매개변수와 동등).

  참고

  [`Node`](reference/reference.md#pytest.nodes.Node "_pytest.nodes.Node") 인수와 어트리뷰트의 이름(새 어트리뷰트가 `path`)은 훅의 경우(이전 인수가 `path`)와 **정반대**입니다.

  이는 역사적인 이유로 생긴 아쉬운 결과이며, [py](https://pypi.org/project/py) 의존성을 서서히 제거해 나가면서 향후 버전에서 해결될 것입니다(더 자세한 논의는 [#9283](https://github.com/pytest-dev/pytest/issues/9283) 참고).
- [#8251](https://github.com/pytest-dev/pytest/issues/8251): `Node.path`를 `pathlib.Path`로 구현합니다. 생성자에 `path`를 전달하든 `fspath`(사용 중단)를 전달하든 이전 `fspath`와 이 새 어트리뷰트가 모두 설정됩니다. 이는 `fspath` 어트리뷰트(같은 경로를 `py.path.local`로 나타냄)를 대체합니다. [`reportinfo()`](reference/reference.md#pytest.Item.reportinfo "pytest.Item.reportinfo") 같은 메서드의 마이그레이션이 진행 중이므로 `fspath`는 아직 사용 중단되지 않았지만, 향후 릴리스에서 사용 중단할 것으로 예상합니다.

  참고

  [`Node`](reference/reference.md#pytest.nodes.Node "_pytest.nodes.Node") 인수와 어트리뷰트의 이름(새 어트리뷰트가 `path`)은 훅의 경우(이전 인수가 `path`)와 **정반대**입니다.

  이는 역사적인 이유로 생긴 아쉬운 결과이며, [py](https://pypi.org/project/py) 의존성을 서서히 제거해 나가면서 향후 버전에서 해결될 것입니다(더 자세한 논의는 [#9283](https://github.com/pytest-dev/pytest/issues/9283) 참고).
- [#8421](https://github.com/pytest-dev/pytest/issues/8421): [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx")가 이제 매핑/딕셔너리와 시퀀스/리스트 안의 [`Decimal`](../python/library/decimal.md#decimal.Decimal "(python에서)")에 대해 동작합니다.
- [#8606](https://github.com/pytest-dev/pytest/issues/8606): `--fixtures-per-test`와 `--fixtures`를 사용한 pytest 호출이 다음과 같이 보강되었습니다:

  - 픽스처 이름과 함께 픽스처 위치 경로 출력.
  - 픽스처 이름 아래에 픽스처 docstring의 첫 번째 부분 출력.
  - `--verbose` 옵션을 사용하면 픽스처 이름 아래에 픽스처 docstring 전체 출력.
- [#8761](https://github.com/pytest-dev/pytest/issues/8761): 사용자가 pytest 버전에 따라 무언가를 하는 것(예: 이후 버전에서 도입된 훅 선언)을 더 간단하게 해 주는 새 [pytest.version_tuple](reference/reference.md#version-tuple) 어트리뷰트.
- [#8789](https://github.com/pytest-dev/pytest/issues/8789): `pyproject.toml`에서 TOML v1.0.0을 지원하기 위해 TOML 파서를 `toml`에서 `tomli`로 전환합니다.
- [#8920](https://github.com/pytest-dev/pytest/issues/8920): 플러그인이 [`Config`](reference/reference.md#pytest.Config "pytest.Config")와 [`Node`](reference/reference.md#pytest.nodes.Node "_pytest.nodes.Node")에 타입 안전하고 충돌 없는 방식으로 데이터를 저장하기 위한 기능인 [`pytest.Stash`](reference/reference.md#pytest.Stash "pytest.Stash")를 추가했습니다. 자세한 내용은 [훅 함수 사이에서 항목에 데이터 저장하기](how-to/writing_hook_functions.md#plugin-stash)를 참고하세요.
- [#8953](https://github.com/pytest-dev/pytest/issues/8953): [`RunResult`](reference/reference.md#pytest.RunResult "pytest.RunResult")의 메서드 [`assert_outcomes()`](reference/reference.md#pytest.RunResult.assert_outcomes "pytest.RunResult.assert_outcomes")가 이제 캡처된 경고의 총수를 단언하는 `warnings` 인수를 받습니다.
- [#8954](https://github.com/pytest-dev/pytest/issues/8954): `--debug` 플래그가 이제 디버그 로그를 보낼 [`str`](../python/builtins/stdtypes.md#str "(python에서)") 파일을 받으며, 기본값은 그대로 `pytestdebug.log`입니다.
- [#9023](https://github.com/pytest-dev/pytest/issues/9023): 환경에 `CI` 또는 `BUILD_NUMBER`가 있으면 `-v`를 사용하지 않더라도 이제 이터러블의 동등성 단언문에 대해 항상 전체 diff를 표시합니다.
- [#9113](https://github.com/pytest-dev/pytest/issues/9113): [`RunResult`](reference/reference.md#pytest.RunResult "pytest.RunResult")의 메서드 [`assert_outcomes()`](reference/reference.md#pytest.RunResult.assert_outcomes "pytest.RunResult.assert_outcomes")가 이제 선택 해제된 테스트의 총수를 단언하는 `deselected` 인수를 받습니다.
- [#9114](https://github.com/pytest-dev/pytest/issues/9114): 나열된 경로를 테스트 세션 동안 [`sys.path`](../python/library/sys.md#sys.path "(python에서)")에 추가하는 [`pythonpath`](reference/reference.md#confval-pythonpath) 설정을 추가했습니다. 현재 pytest-pythonpath 또는 pytest-srcpaths 플러그인을 사용하고 있다면 이를 내장된 `pythonpath` 설정으로 대체할 수 있을 것입니다.

### 개선

- [#7480](https://github.com/pytest-dev/pytest/issues/7480): 메이저 버전 X(예: pytest 7, 8, 9, …)에서 제거될 예정인 사용 중단 항목은 이제 [`PytestDeprecationWarning`](reference/reference.md#pytest.PytestDeprecationWarning "pytest.PytestDeprecationWarning")을 직접 사용하는 대신 [`PytestDeprecationWarning`](reference/reference.md#pytest.PytestDeprecationWarning "pytest.PytestDeprecationWarning")의 서브클래스인 `PytestRemovedInXWarning` 경고 범주를 사용합니다.

  자세한 내용은 [하위 호환성 정책](backwards-compatibility.md#backwards-compatibility)를 참고하세요.
- [#7864](https://github.com/pytest-dev/pytest/issues/7864): 경고 필터를 파싱할 때의 오류 메시지를 개선했습니다.

  이전에는 pytest가 내부 트레이스백을 표시했는데, 이는 보기 흉할 뿐만 아니라 때로는 문제의 원인(예를 들어 특정 경고 타입을 임포트하는 중 발생한 `ImportError`)을 가리기도 했습니다.
- [#8335](https://github.com/pytest-dev/pytest/issues/8335): 숫자 시퀀스에 대한 [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx") 단언 메시지를 개선했습니다.

  이제 단언 메시지는 각 차이의 인덱스와 오차를 담은 표를 출력합니다. 예:

  ```python
  >       assert [1, 2, 3, 4] == pytest.approx([1, 3, 3, 5])
  E       assert comparison failed for 2 values:
  E         Index | Obtained | Expected
  E         1     | 2        | 3 +- 3.0e-06
  E         3     | 4        | 5 +- 5.0e-06
  ```
- [#8403](https://github.com/pytest-dev/pytest/issues/8403): 기본적으로 pytest는 출력이 너무 어수선해지지 않도록 단언 오류의 긴 문자열을 잘라내며, 현재 기본값은 `240`자입니다.

  그러나 어떤 경우에는 더 긴 출력이 실패를 진단하는 데 도움이 되거나 심지어 꼭 필요합니다. 이제 `-v`를 사용하면 잘라내기 임계값이 `2400`자로 늘어나고, `-vv` 이상을 사용하면 잘라내기가 완전히 비활성화됩니다.
- [#8509](https://github.com/pytest-dev/pytest/issues/8509): pytest 6.2.0부터 테스트 이름에 `/` 가 있을 때 [`unittest.TestCase.setUpClass()`](../python/library/unittest.md#unittest.TestCase.setUpClass "(python에서)")가 호출되지 않던 문제를 수정했습니다.

  이는 pytest 노드 ID의 경로 부분을 가리킵니다. 예를 들어 노드 ID `tests/test_file.py::TestClass::test_it`에서 `TestClass::test_it`입니다.

  이제 테스트 이름에 `/`가 포함되지 않는다고 가정하는 대신, 테스트 경로에 `::`가 포함되지 않는다고 가정합니다. 앞으로 두 경우가 모두 동작하도록 만들 계획입니다.
- [#8803](https://github.com/pytest-dev/pytest/issues/8803): 이제 cli 로그에서 사용자 정의 로그 수준에 색상을 추가할 수 있습니다.

  [`pytest_configure`](reference/reference.md#std-hook-pytest_configure) 훅에서 `add_color_level`을 사용하여 색상을 추가할 수 있습니다:

  ```python
  logging_plugin = config.pluginmanager.get_plugin('logging-plugin')
  logging_plugin.log_cli_handler.formatter.add_color_level(logging.INFO, 'cyan')
  logging_plugin.log_cli_handler.formatter.add_color_level(logging.SPAM, 'blue')
  ```

  자세한 내용은 [색상 사용자 지정하기](how-to/logging.md#log-colors)를 참고하세요.
- [#8822](https://github.com/pytest-dev/pytest/issues/8822): `--fixtures` 또는 `--fixtures-by-test`에서 픽스처 경로를 표시할 때, pytest 자체에서 제공하는 픽스처는 이제 `site-packages` 디렉터리에 있는 파일의 전체 경로 대신 축약된 경로를 표시합니다.
- [#8898](https://github.com/pytest-dev/pytest/issues/8898): 이제 매개변수화 ID를 생성할 때 복소수를 부동소수점 수 및 정수와 같은 방식으로 처리합니다.
- [#9062](https://github.com/pytest-dev/pytest/issues/9062): `--stepwise-skip`은 이제 암묵적으로 `--stepwise`를 활성화하며 단독으로 사용할 수 있습니다.
- [#9205](https://github.com/pytest-dev/pytest/issues/9205): [`pytest.Cache.set()`](reference/reference.md#pytest.Cache.set "pytest.Cache.set")은 이제 딕셔너리를 저장할 때 키 순서를 보존합니다.

### 버그 수정

- [#7124](https://github.com/pytest-dev/pytest/issues/7124): `--doctest-modules`를 지정했을 때 `__main__.py`가 `ImportError`를 발생시키던 문제를 수정했습니다.
- [#8061](https://github.com/pytest-dev/pytest/issues/8061): 부모 테스트 클래스에서 상속된 `staticmethod` 테스트 케이스가 실패하던 문제를 수정했습니다.
- [#8192](https://github.com/pytest-dev/pytest/issues/8192): `testdir.makefile`은 이전 pytest 버전과의 하위 호환성을 유지하기 위해 이제 `.`으로 시작하지 않는 값을 조용히 받아들입니다.

  `pytester.makefile`은 이제 `ext` 인수에 `.`이 빠져 있으면 더 명확한 오류를 냅니다.
- [#8258](https://github.com/pytest-dev/pytest/issues/8258): pytest가 시작되는 동안 [`faulthandler`](../python/library/faulthandler.md#module-faulthandler "(python에서)") 모듈이 이미 활성화되어 있으면(예를 들어 `python -X dev -m pytest`를 사용할 때) pytest의 `faulthandler` 지원이 크래시 시 트레이스백을 덤프하지 않던 문제를 수정했습니다.
- [#8317](https://github.com/pytest-dev/pytest/issues/8317): `getpass.getuser()`에서 얻은 잘못된 디렉터리 문자가 `OSError`를 발생시키던 문제를 수정했습니다.
- [#8367](https://github.com/pytest-dev/pytest/issues/8367): `Class.from_parent`가 추가 키워드 인수를 생성자로 전달하도록 수정했습니다.
- [#8377](https://github.com/pytest-dev/pytest/issues/8377): 테스트 선택 옵션 `pytest -k`와 `pytest -m`은 이제 슬래시(`/`) 문자가 포함된 이름과의 매칭을 지원합니다.
- [#8384](https://github.com/pytest-dev/pytest/issues/8384): `@pytest.mark.skip` 데코레이터가 이제 인수를 올바르게 처리합니다. `reason` 인수가 실수로 위치 인수와 키워드 인수로 모두 주어지면(예를 들어 `skipif`와 혼동하여) 이제 `TypeError`가 발생합니다. 이전에는 그러한 테스트가 조용히 건너뛰어지고 위치 인수는 무시되었습니다. 또한 `reason`은 이제 (키워드 전용이 아니라) 위치 또는 키워드 인수로 올바르게 문서화되어 있습니다.
- [#8394](https://github.com/pytest-dev/pytest/issues/8394): 고전적인 setup/teardown을 처리하는 내부 픽스처에 비공개 이름을 사용하여, 기본 `--fixtures` 실행에서는 표시되지 않도록 했습니다(다만 `--fixtures -v`에서는 여전히 표시됩니다).
- [#8456](https://github.com/pytest-dev/pytest/issues/8456): [`required_plugins`](reference/reference.md#confval-required_plugins) 설정 옵션이 이제 플러그인의 사전 릴리스가 설치된 경우에도 올바르게 동작하며, 해당 플러그인이 전혀 설치되지 않았다고 잘못 주장하지 않습니다.
- [#8464](https://github.com/pytest-dev/pytest/issues/8464): `-c <config file>`은 이제 `rootdir`도 `<config file>`이 있는 디렉터리로 올바르게 정의합니다.
- [#8503](https://github.com/pytest-dev/pytest/issues/8503): `setuptools`가 설치되어 있지 않을 때 [`pytest.MonkeyPatch.syspath_prepend()`](reference/reference.md#pytest.MonkeyPatch.syspath_prepend "pytest.MonkeyPatch.syspath_prepend")가 더 이상 실패하지 않습니다. 이제 `pkg_resources`가 이전에 임포트된 경우에만 `pkg_resources.fixup_namespace_packages`를 호출합니다. 그렇지 않은 경우에는 필요하지 않기 때문입니다.
- [#8548](https://github.com/pytest-dev/pytest/issues/8548): `log-cli-format`의 정밀도 너비를 처리하는 수정을 도입하여, 특정 형식에서의 출력 색상 표시를 바로잡았습니다.
- [#8796](https://github.com/pytest-dev/pytest/issues/8796): doctest를 건너뛸 때 발생하던 내부 오류를 수정했습니다.
- [#8983](https://github.com/pytest-dev/pytest/issues/8983): 테스트 선택 옵션 `pytest -k`와 `pytest -m`은 이제 백슬래시(`\`) 문자가 포함된 이름과의 매칭을 지원합니다. 백슬래시는 이스케이프 문자가 아니라 문자 그대로 처리됩니다(매칭 대상 값은 이미 이스케이프되어 있습니다).
- [#8990](https://github.com/pytest-dev/pytest/issues/8990): 일부 경우에 `pytest -vv`가 내부 예외 `AttributeError: 'str' object has no attribute 'relative_to'`로 크래시하던 문제를 수정했습니다.
- [#9077](https://github.com/pytest-dev/pytest/issues/9077): 세션 스코프 픽스처에서 `request.fspath` / `request.path`에 접근할 때의 혼란스러운 오류 메시지를 수정했습니다.
- [#9131](https://github.com/pytest-dev/pytest/issues/9131): `--pastebin`이 사용하는 URL을 [bpa.st](http://bpa.st)를 사용하도록 수정했습니다.
- [#9163](https://github.com/pytest-dev/pytest/issues/9163): 재작성된 assert 문에 대해 끝 줄 번호와 끝 열 오프셋이 이제 올바르게 설정됩니다.
- [#9169](https://github.com/pytest-dev/pytest/issues/9169): 재작성된 파일 안에서 `importlib.resources`의 `files` API를 지원합니다.
- [#9272](https://github.com/pytest-dev/pytest/issues/9272): nose 호환용 모듈 수준 픽스처 `setup()`과 `teardown()`은 이제 테스트 함수마다가 아니라 모듈당 한 번만 호출됩니다. 또한 이제 객체 수준의 `setup`/`teardown`이 정의되어 있더라도 호출됩니다.

### 문서 개선

- [#4320](https://github.com/pytest-dev/pytest/issues/4320): `pytester.copy_example` 문서를 개선했습니다.
- [#5105](https://github.com/pytest-dev/pytest/issues/5105): 자동으로 생성되는 [Pytest Plugin List](https://docs.pytest.org/en/stable/reference/plugin_list.html#plugin-list)를 추가했습니다. 이 목록은 주기적으로 갱신됩니다.
- [#8337](https://github.com/pytest-dev/pytest/issues/8337): [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx") 문서에서 [numpy.testing](https://numpy.org/doc/stable/reference/routines.testing.html) 모듈을 권장합니다.
- [#8655](https://github.com/pytest-dev/pytest/issues/8655): `--pdbcls`의 도움말 텍스트가 옵션의 동작을 더 정확하게 반영합니다.
- [#9210](https://github.com/pytest-dev/pytest/issues/9210): `confcutdir`이 설정 옵션이라는 잘못된 문서를 제거했습니다. 이는 `--confcutdir` 명령줄 옵션을 통해서만 설정할 수 있습니다.
- [#9242](https://github.com/pytest-dev/pytest/issues/9242): PDF 문서의 유니코드 지원을 개선하기 위해 [`](#id2)더 새로운 Ubuntu 버전 <<https://blog.readthedocs.com/new-build-specification/>>`__`을 사용하도록 readthedocs 설정을 업그레이드했습니다.
- [#9341](https://github.com/pytest-dev/pytest/issues/9341): [Python이 아닌 테스트 다루기](example/nonpython.md#non-python-tests)에 흔히 사용되는 여러 메서드가 이제 레퍼런스 문서에 올바르게 문서화되어 있습니다. 이전에는 문서화되어 있지 않았습니다.

### 사소한/내부 변경 사항

- [#8133](https://github.com/pytest-dev/pytest/issues/8133): 더 견고한 릴리스 도구를 위해 `SETUPTOOLS_SCM_PRETEND_VERSION_FOR_PYTEST`를 사용할 수 있도록 `setuptools_scm` 6.x로 이전했습니다.
- [#8174](https://github.com/pytest-dev/pytest/issues/8174): 내부 pytest 타입/함수에 다음과 같은 변경이 이루어졌습니다:

  - `_pytest.code.getfslineno()` 함수가 `py.path.local` 대신 `Path`를 반환합니다.
  - `_pytest.python.path_matches_patterns()` 함수가 `py.path.local` 대신 `Path`를 받습니다.
  - `_pytest._code.Traceback.cut()` 함수가 `py.path.local`뿐만 아니라 모든 `os.PathLike[str]`을 받습니다.
- [#8248](https://github.com/pytest-dev/pytest/issues/8248): 내부 구조 변경: 타입 정보를 이어받도록 `python.PyObjMixin`이 `nodes.Node`를 상속하게 했습니다.
- [#8432](https://github.com/pytest-dev/pytest/issues/8432): `allow_module_level=True`를 전달하지 않고 모듈 수준에서 [`pytest.skip()`](reference/reference.md#pytest.skip "pytest.skip")을 사용할 때의 오류 메시지를 개선했습니다.
- [#8818](https://github.com/pytest-dev/pytest/issues/8818): 예제 테스트가 독립적으로 실행되도록 `regendoc`이 `TOX_ENV` cachedir 선택에서 제외되게 했습니다.
- [#8913](https://github.com/pytest-dev/pytest/issues/8913): 내부 리팩터링 이후 비공개 `CallSpec2._arg2scopenum` 어트리뷰트가 제거되었습니다.
- [#8967](https://github.com/pytest-dev/pytest/issues/8967): [`pytest_assertion_pass`](reference/reference.md#std-hook-pytest_assertion_pass)는 더 이상 실험적 기능으로 간주되지 않으며, 앞으로의 변경은 더 신중하게 검토됩니다.
- [#9202](https://github.com/pytest-dev/pytest/issues/9202): bash 업로더 대신 codecov에 커버리지 보고서를 업로드하는 GitHub Action을 추가했습니다.
- [#9225](https://github.com/pytest-dev/pytest/issues/9225): sdist와 휠(wheel) 아티팩트를 만드는 명령을 변경했습니다. setup.py 대신 build 패키지를 사용합니다.
- [#9351](https://github.com/pytest-dev/pytest/issues/9351): doc/en/example/special.rst의 사소한 오타를 수정했습니다.

## pytest 6.2.5 (2021-08-29)

### 사소한/내부 변경 사항

- [#8494](https://github.com/pytest-dev/pytest/issues/8494): 이제 Python 3.10을 지원합니다.
- [#9040](https://github.com/pytest-dev/pytest/issues/9040): `pluggy 1.0` 이상과의 호환성을 활성화했습니다.

## pytest 6.2.4 (2021-05-04)

### 버그 수정

- [#8539](https://github.com/pytest-dev/pytest/issues/8539): Python 3.10에서의 단언문 재작성을 수정했습니다.

## pytest 6.2.3 (2021-04-03)

### 버그 수정

- [#8414](https://github.com/pytest-dev/pytest/issues/8414): 이전에는 pytest가 `/tmp` 아래에 모든 사용자가 읽을 수 있는 권한으로 디렉터리를 생성했습니다. 이는 시스템의 모든 사용자가 테스트가 임시 디렉터리(`tmp_path`/`tmpdir` 픽스처가 생성한 디렉터리 등)에 쓴 정보를 읽을 수 있었다는 뜻입니다. 이제 이 디렉터리는 비공개 권한으로 생성됩니다.

  이전에는 기존의 `/tmp/pytest-of-<username>` 디렉터리가 다른 사용자의 소유이더라도 pytest가 조용히 사용했습니다. 이는 다른 사용자가 그러한 디렉터리를 미리 만들어 두고 다른 사용자의 임시 디렉터리를 장악할 수 있다는 뜻입니다. 이제 이러한 상황에서는 오류가 발생합니다.

## pytest 6.2.2 (2021-01-25)

### 버그 수정

- [#8152](https://github.com/pytest-dev/pytest/issues/8152): 이유가 비어 있을 때 상세 테스트 요약 줄에 건너뛴 이유로 “(<Skipped instance>)”가 표시되던 문제를 수정했습니다.
- [#8249](https://github.com/pytest-dev/pytest/issues/8249): `twisted.logger`와 함께 실행하면서 `pytest --capture=no`를 사용하는 경우의 `faulthandler` 플러그인을 수정했습니다.

## pytest 6.2.1 (2020-12-15)

### 버그 수정

- [#7678](https://github.com/pytest-dev/pytest/issues/7678): 호스트에서 컴파일되고 나중에 UNC로 마운트된 경로에서 로드된 파일에 대해 `ImportPathMismatchError`가 발생하던 버그를 수정했습니다(Windows).
- [#8132](https://github.com/pytest-dev/pytest/issues/8132): `approx`의 회귀를 수정했습니다. 6.2.0에서 `approx`는 숫자가 아닌 타입을 다룰 때 더 이상 `TypeError`를 발생시키지 않고 일반 비교로 대체합니다. 6.2.0 이전에는 tf.DeviceArray 같은 배열 타입이 스칼라 사례로 넘어갔고, 원소가 하나뿐이면 우연히 스칼라와 올바르게 비교되었습니다. 6.2.0 이후에는 이러한 타입이 표준 Python 숫자 계층도 `numpy.ndarray`도 상속하지 않기 때문에 실패하기 시작했습니다.

  `approx`는 이제 인수가 배열 프로토콜을 노출하고 스칼라가 아니면 `numpy.ndarray`로 변환합니다. 이로써 크기와 관계없이 배열과 유사한 객체를 numpy 배열처럼 처리합니다.

## pytest 6.2.0 (2020-12-12)

### 호환성을 깨는 변경 사항

- [#7808](https://github.com/pytest-dev/pytest/issues/7808): pytest는 이제 python3.6 이상만 지원합니다.

### 사용 중단

- [#7469](https://github.com/pytest-dev/pytest/issues/7469): 다음 클래스/함수를 직접 생성하거나 호출하는 것은 이제 사용 중단되었습니다:

  - `_pytest.cacheprovider.Cache`
  - `_pytest.cacheprovider.Cache.for_config()`
  - `_pytest.cacheprovider.Cache.clear_cache()`
  - `_pytest.cacheprovider.Cache.cache_dir_from_config()`
  - `_pytest.capture.CaptureFixture`
  - `_pytest.fixtures.FixtureRequest`
  - `_pytest.fixtures.SubRequest`
  - `_pytest.logging.LogCaptureFixture`
  - `_pytest.pytester.Pytester`
  - `_pytest.pytester.Testdir`
  - `_pytest.recwarn.WarningsRecorder`
  - `_pytest.recwarn.WarningsChecker`
  - `_pytest.tmpdir.TempPathFactory`
  - `_pytest.tmpdir.TempdirFactory`

  이들은 항상 비공개로 간주되어 왔지만, 이제 사용 중단 경고를 발생시키며 pytest 8.0.0에서는 하드 오류가 될 수 있습니다.
- [#7530](https://github.com/pytest-dev/pytest/issues/7530): `--strict` 명령줄 옵션이 사용 중단되었습니다. 대신 `--strict-markers`를 사용하세요.

  앞으로 `--strict`를 다시 도입하여 엄격성과 관련된 모든 옵션(현재는 `--strict-markers`와 `--strict-config`이며, 앞으로 더 도입될 수 있습니다)을 아우르는 플래그로 만들 계획이 있습니다.
- [#7988](https://github.com/pytest-dev/pytest/issues/7988): `@pytest.yield_fixture` 데코레이터/함수가 이제 사용 중단되었습니다. 대신 [`pytest.fixture()`](reference/reference.md#pytest.fixture "pytest.fixture")를 사용하세요.

  `yield_fixture`는 아주 오랫동안 `fixture`의 별칭이었으므로 안전하게 검색 후 바꾸기를 할 수 있습니다.

### 기능

- [#5299](https://github.com/pytest-dev/pytest/issues/5299): pytest는 이제 Python>=3.8에서 테스트 중에 발생하는 raise 불가능 예외와 처리되지 않은 스레드 예외에 대해 경고합니다. 자세한 내용은 [발생시킬 수 없는 예외와 처리되지 않은 스레드 예외에 대한 경고](how-to/failures.md#unraisable)을 참고하세요.
- [#7425](https://github.com/pytest-dev/pytest/issues/7425): 새로운 [`pytester`](reference/reference.md#std-fixture-pytester) 픽스처입니다. [`testdir`](reference/reference.md#std-fixture-testdir)과 동일하지만, 해당 메서드는 적절한 경우 `py.path.local` 대신 [`pathlib.Path`](../python/library/pathlib.md#pathlib.Path "(python에서)")를 반환합니다.

  이는 향후 `py`에 대한 의존성을 제거하기 위해 내부적으로 [`pathlib.Path`](../python/library/pathlib.md#pathlib.Path "(python에서)") 객체를 사용하려는 움직임의 일부입니다.

  내부적으로 이전의 `pytest.Testdir`은 이제 [`Pytester`](reference/reference.md#pytest.Pytester "pytest.Pytester")를 감싸는 얇은 래퍼이며, 이전 인터페이스를 보존합니다.
- [#7695](https://github.com/pytest-dev/pytest/issues/7695): 딕셔너리를 반환해야 하는 새로운 훅 `pytest_markeval_namespace`가 추가되었습니다. 이 딕셔너리는 skipif/xfail/xpass 마커를 평가할 때 사용할 수 있는 “전역” 변수를 보강하는 데 사용됩니다.

  의사 코드 예

  `conftest.py`:

  ```python
  def pytest_markeval_namespace():
      return {"color": "red"}
  ```

  `test_func.py`:

  ```python
  @pytest.mark.skipif("color == 'blue'", reason="Color is not red")
  def test_func():
      assert False
  ```
- [#8006](https://github.com/pytest-dev/pytest/issues/8006): 이제 [`monkeypatch`](reference/reference.md#std-fixture-monkeypatch) 픽스처를 사용할 수 없는 경우 `pytest.MonkeyPatch()`로 [`MonkeyPatch`](reference/reference.md#pytest.MonkeyPatch "pytest.MonkeyPatch") 객체를 직접 생성할 수 있습니다. 이전에는 일부 사용자가 비공개 `_pytest.monkeypatch.MonkeyPatch` 네임스페이스에서 이를 임포트했습니다.

  또한 [`MonkeyPatch.context`](reference/reference.md#pytest.MonkeyPatch.context "pytest.MonkeyPatch.context")는 이제 클래스 메서드이며, `with MonkeyPatch.context() as mp: ...`처럼 사용할 수 있습니다. `monkeypatch` 픽스처와 달리 직접 생성한 인스턴스는 자동으로 `undo()`되지 않으므로, 이것이 `MonkeyPatch`를 직접 사용할 때 권장되는 방법입니다.

### 개선

- [#1265](https://github.com/pytest-dev/pytest/issues/1265): `pytester.run_pytest().stdout` 등에서 반환되는 [`LineMatcher`](reference/reference.md#pytest.LineMatcher "pytest.LineMatcher") 클래스에 `__str__` 구현을 추가했습니다. 기존 `str()` 메서드처럼 전체 출력을 반환합니다.
- [#2044](https://github.com/pytest-dev/pytest/issues/2044): 상세 모드에서 이제 테스트의 터미널 줄에 있는 “SKIPPED”, “XFAIL” 또는 “XPASS” 뒤에 테스트를 건너뛴 이유를 표시합니다.
- [#7469](https://github.com/pytest-dev/pytest/issues/7469) 내장 pytest 픽스처의 타입이 이제 내보내지므로 테스트 함수의 타입 어노테이션에 사용할 수 있습니다. 새로 내보낸 타입은 다음과 같습니다:

  - [`request`](reference/reference.md#std-fixture-request) 픽스처의 `pytest.FixtureRequest`.
  - [`cache`](reference/reference.md#std-fixture-cache) 픽스처의 `pytest.Cache`.
  - [`capfd`](reference/reference.md#std-fixture-capfd) 및 [`capsys`](reference/reference.md#std-fixture-capsys) 픽스처의 `pytest.CaptureFixture[str]`.
  - [`capfdbinary`](reference/reference.md#std-fixture-capfdbinary) 및 [`capsysbinary`](reference/reference.md#std-fixture-capsysbinary) 픽스처의 `pytest.CaptureFixture[bytes]`.
  - [`caplog`](reference/reference.md#std-fixture-caplog) 픽스처의 `pytest.LogCaptureFixture`.
  - [`pytester`](reference/reference.md#std-fixture-pytester) 픽스처의 `pytest.Pytester`.
  - [`testdir`](reference/reference.md#std-fixture-testdir) 픽스처의 `pytest.Testdir`.
  - [`tmpdir_factory`](reference/reference.md#std-fixture-tmpdir_factory) 픽스처의 `pytest.TempdirFactory`.
  - [`tmp_path_factory`](reference/reference.md#std-fixture-tmp_path_factory) 픽스처의 `pytest.TempPathFactory`.
  - [`monkeypatch`](reference/reference.md#std-fixture-monkeypatch) 픽스처의 `pytest.MonkeyPatch`.
  - [`recwarn`](reference/reference.md#std-fixture-recwarn) 픽스처의 `pytest.WarningsRecorder`.

  이들을 직접 생성하는 것은 지원되지 않습니다(`MonkeyPatch` 제외). 타입 어노테이션에서만 사용하기 위한 것입니다. 직접 생성하면 사용 중단 경고가 발생하며, pytest 8.0에서는 하드 오류가 될 수 있습니다.

  이들을 상속하는 것도 지원되지 않습니다. 현재 런타임에 강제되지는 않지만 mypy 같은 타입 검사기가 감지합니다.
- [#7527](https://github.com/pytest-dev/pytest/issues/7527): 같은 타입의 [`namedtuple`](../python/library/collections.md#collections.namedtuple "(python에서)") 인스턴스 간 비교가 실패하면, pytest는 이제 인덱스 대신 서로 다른 필드 이름(중첩될 수 있음)을 표시합니다.
- [#7615](https://github.com/pytest-dev/pytest/issues/7615): [`Node.warn`](reference/reference.md#pytest.nodes.Node.warn "_pytest.nodes.Node.warn")은 이제 [`PytestWarning`](reference/reference.md#pytest.PytestWarning "pytest.PytestWarning")뿐만 아니라 [`Warning`](../python/builtins/exceptions.md#Warning "(python에서)")의 모든 서브클래스를 허용합니다.
- [#7701](https://github.com/pytest-dev/pytest/issues/7701): `--collected-only`를 사용할 때의 보고를 개선했습니다. 이제 요약 통계에 수집된 테스트 수를 표시합니다.
- [#7710](https://github.com/pytest-dev/pytest/issues/7710): [`pytest.approx()`](reference/reference.md#pytest.approx "pytest.approx")에서 숫자가 아닌 타입에 대해 [`TypeError`](../python/builtins/exceptions.md#TypeError "(python에서)")를 발생시키는 대신 엄격한 동등성 비교를 사용합니다.

  이는 3.7 이전에는 문서화되지 않은 동작이었지만, 이제 공식적으로 지원되는 기능입니다.
- [#7938](https://github.com/pytest-dev/pytest/issues/7938): `--stepwise-skip`의 축약형인 새로운 `--sw-skip` 인수입니다.
- [#8023](https://github.com/pytest-dev/pytest/issues/8023): [`norecursedirs`](reference/reference.md#confval-norecursedirs)의 기본값에 `'node_modules'`를 추가했습니다.
- [#8032](https://github.com/pytest-dev/pytest/issues/8032): (Python 3.8의 [`unittest`](../python/library/unittest.md#module-unittest "(python에서)")에 도입된) [`doClassCleanups`](../python/library/unittest.md#unittest.TestCase.doClassCleanups "(python에서)")가 이제 적절하게 호출됩니다.

### 버그 수정

- [#4824](https://github.com/pytest-dev/pytest/issues/4824): autouse 픽스처와 xunit 픽스처를 사용하는 항목 수집에서 이차 시간 동작을 수정하고 성능을 개선했습니다.
- [#7758](https://github.com/pytest-dev/pytest/issues/7758): 패키지의 일부 파일이 실패한 테스트를 포함하고 있는데도 `--lf`에서 누락되던 문제를 수정했습니다. pytest 5.4.0에서 발생한 회귀입니다.
- [#7911](https://github.com/pytest-dev/pytest/issues/7911): [`tmp_path`](reference/reference.md#std-fixture-tmp_path)와 [`tmpdir`](reference/reference.md#std-fixture-tmpdir)이 생성한 디렉터리는 이제 3일 동안 수정되지 않으면 오래된 것으로 간주됩니다(이전 값은 3시간). 이는 오래 실행되는 테스트 스위트에서 아직 사용 중인 디렉터리가 삭제되는 것을 방지하기 위한 것입니다.
- [#7913](https://github.com/pytest-dev/pytest/issues/7913): [`readline`](../python/library/readline.md#module-readline "(python에서)") 모듈이 관련된 경우 [`pytester.spawn`](reference/reference.md#pytest.Pytester.spawn "pytest.Pytester.spawn")에서 크래시하거나 멈추던 문제를 수정했습니다.
- [#7951](https://github.com/pytest-dev/pytest/issues/7951): 테스트 수집 시 재귀 심볼릭 링크 처리를 수정했습니다.
- [#7981](https://github.com/pytest-dev/pytest/issues/7981): 수집 중에 심볼릭 링크된 디렉터리를 따라가지 않던 문제를 수정했습니다. pytest 6.1.0에서 발생한 회귀입니다.
- [#8016](https://github.com/pytest-dev/pytest/issues/8016): `pytest --doctest-modules path/to/an/__init__.py`를 사용할 때 doctest가 하나만 수집되던 문제를 수정했습니다.

### 문서 개선

- [#7429](https://github.com/pytest-dev/pytest/issues/7429): doctest 건너뛰기에 대한 정보와 사용 사례를 추가했습니다.
- [#7780](https://github.com/pytest-dev/pytest/issues/7780): 상속해서는 안 되는 클래스가 이제 API 레퍼런스에 `final class`로 표시됩니다.
- [#7872](https://github.com/pytest-dev/pytest/issues/7872): `_pytest.config.argparsing.Parser.addini()`가 명시적인 `None`과 `"string"`을 받습니다.
- [#7878](https://github.com/pytest-dev/pytest/issues/7878): 풀 리퀘스트 섹션에서 변경 이력과 저자 파일을 편집한 후 커밋하도록 요청합니다.

### 사소한/내부 변경 사항

- [#7802](https://github.com/pytest-dev/pytest/issues/7802): `attrs` 의존성 요구 사항이 이제 >=17.4.0 대신 >=19.2.0입니다.
- [#8014](https://github.com/pytest-dev/pytest/issues/8014): pytest의 단언문 재작성으로 생성된 `.pyc` 파일이 이제 Python>=3.7에서 더 새로운 [**PEP 552**](https://peps.python.org/pep-0552/) 형식을 따릅니다. (이 파일은 내부용이며 pytest 자체만 해석합니다.)

## pytest 6.1.2 (2020-10-28)

### 버그 수정

- [#7758](https://github.com/pytest-dev/pytest/issues/7758): 패키지의 일부 파일이 실패한 테스트를 포함하고 있는데도 `--lf`에서 누락되던 문제를 수정했습니다. pytest 5.4.0에서 발생한 회귀입니다.
- [#7911](https://github.com/pytest-dev/pytest/issues/7911): `tmpdir`이 생성한 디렉터리는 이제 3일 동안 수정되지 않으면 오래된 것으로 간주됩니다(이전 값은 3시간). 이는 오래 실행되는 테스트 스위트에서 아직 사용 중인 디렉터리가 삭제되는 것을 방지하기 위한 것입니다.

### 문서 개선

- [#7815](https://github.com/pytest-dev/pytest/issues/7815): `pytest._fillfuncargs()`에 대한 사용 중단 경고 메시지를 개선했습니다.

## pytest 6.1.1 (2020-10-03)

### 버그 수정

- [#7807](https://github.com/pytest-dev/pytest/issues/7807): 부모 디렉터리에도 설정 파일이 있는 일부 단순하지 않은 경우에 잘못된 rootdir이 결정되던 pytest 6.1.0의 회귀를 수정했습니다.
- [#7814](https://github.com/pytest-dev/pytest/issues/7814): [`testpaths`](reference/reference.md#confval-testpaths)가 사용되고 절대 경로를 포함할 때 헤더 보고에서 크래시하던 문제를 수정했습니다(6.1.0의 회귀).

## pytest 6.1.0 (2020-09-26)

### 호환성을 깨는 변경 사항

- [#5585](https://github.com/pytest-dev/pytest/issues/5585): 정책에 따라 5.X 시리즈에서 사용 중단된 다음 기능이 이제 제거되었습니다:

  - `FixtureRequest`, `Metafunc`, `Function` 클래스의 읽기 전용 프로퍼티 `funcargnames`. `fixturenames` 어트리뷰트를 사용하세요.
  - `@pytest.fixture`는 더 이상 위치 인수를 지원하지 않습니다. 대신 모든 인수를 키워드로 전달하세요.
  - `Node` 서브클래스를 직접 생성하면 이제 오류가 발생합니다. 대신 `from_parent`를 사용하세요.
  - `junit_family`의 기본값이 `xunit2`로 변경되었습니다. 이전 형식이 필요하면 설정 파일에 `junit_family=xunit1`을 추가하세요.
  - `TerminalReporter`에는 더 이상 `writer` 어트리뷰트가 없습니다. 플러그인 작성자는 `TerminalWriter` 객체에 직접 접근하는 대신 `TerminalReporter`의 공개 함수를 사용할 수 있습니다.
  - `--result-log` 옵션이 제거되었습니다. 대신 [pytest-reportlog](https://github.com/pytest-dev/pytest-reportlog) 플러그인을 사용하는 것이 좋습니다.

  자세한 내용은 문서의 [사용 중단과 제거](deprecations.md)를 참고하세요.

### 사용 중단

- [#6981](https://github.com/pytest-dev/pytest/issues/6981): `pytest.collect` 모듈이 사용 중단되었습니다. 이 모듈의 모든 이름은 `pytest`에서 직접 임포트할 수 있습니다.
- [#7097](https://github.com/pytest-dev/pytest/issues/7097): `pytest._fillfuncargs` 함수가 사용 중단되었습니다. 이 함수는 오래된 플러그인과의 하위 호환성을 위해 유지되어 왔습니다.

  이 함수의 기능은 직접 사용하도록 의도된 것이 아니지만, 꼭 대체해야 한다면 대신 `function._request._fillfixtures()`를 사용하세요. 다만 이는 공개 API가 아니며 향후 깨질 수 있다는 점에 유의하세요.
- [#7210](https://github.com/pytest-dev/pytest/issues/7210): `-k`의 특수 구문 `-k '-expr'`이 사용 중단되었습니다. 대신 `-k 'not expr'`을 사용하세요.

  `-k`의 특수 구문 `-k 'expr:'`이 사용 중단되었습니다. 이를 사용하고 있고 대체 수단을 원하면 이슈를 열어 주세요.
- [#7255](https://github.com/pytest-dev/pytest/issues/7255): `pytest_warning_captured` 훅이 [`pytest_warning_recorded`](reference/reference.md#std-hook-pytest_warning_recorded)로 대체되어 사용 중단되었으며, 향후 버전에서 제거될 예정입니다.
- [#7648](https://github.com/pytest-dev/pytest/issues/7648): `FSCollector`와 `Package`의 `gethookproxy()` 및 `isinitpath()` 메서드가 사용 중단되었습니다. 대신 `self.session.gethookproxy()`와 `self.session.isinitpath()`를 사용하세요. 이는 모든 pytest 버전에서 동작할 것입니다.

### 기능

- [#7667](https://github.com/pytest-dev/pytest/issues/7667): 새로운 `--durations-min` 명령줄 플래그는 `--durations`가 표시하는 가장 느린 테스트 목록에 포함될 최소 소요 시간을 제어합니다. 이전에는 이 값이 `0.005s`로 하드코딩되어 있었습니다.

### 개선

- [#6681](https://github.com/pytest-dev/pytest/issues/6681): 초기화의 초기 단계에서 발생하는 내부 pytest 경고가 이제 올바르게 처리되며 [`filterwarnings`](reference/reference.md#confval-filterwarnings) 또는 `--pythonwarnings/-W`를 통해 필터링할 수 있습니다.

  이는 또한 오래된 여러 문제도 해결합니다: [#2891](https://github.com/pytest-dev/pytest/issues/2891), [#7620](https://github.com/pytest-dev/pytest/issues/7620), [#7426](https://github.com/pytest-dev/pytest/issues/7426).
- [#7572](https://github.com/pytest-dev/pytest/issues/7572): `required_plugins`에 나열된 플러그인이 없거나 `--strict-config`와 함께 알 수 없는 설정 키를 사용하면, 이제 스택 트레이스 대신 간단한 오류 메시지가 표시됩니다.
- [#7685](https://github.com/pytest-dev/pytest/issues/7685): [`Config`](reference/reference.md#pytest.Config "pytest.Config")에 두 개의 새로운 어트리뷰트 [`rootpath`](reference/reference.md#pytest.Config.rootpath "pytest.Config.rootpath")와 [`inipath`](reference/reference.md#pytest.Config.inipath "pytest.Config.inipath")를 추가했습니다. 이 어트리뷰트는 기존 `rootdir` 및 `inifile` 어트리뷰트의 [`pathlib.Path`](../python/library/pathlib.md#pathlib.Path "(python에서)") 버전이며, 가능하면 기존 것보다 우선하여 사용해야 합니다.
- [#7780](https://github.com/pytest-dev/pytest/issues/7780): 상속되도록 설계되지 않은 공개 클래스가 이제 [`@final`](../python/library/typing.md#typing.final "(python에서)")로 표시됩니다. 이러한 클래스를 상속하는 코드는 타입 검사(예: mypy) 오류를 일으키지만 런타임에는 여전히 동작합니다. 현재 `final` 지정은 API 레퍼런스에 나타나지 않지만 앞으로는 나타나기를 기대합니다.

### 버그 수정

- [#1953](https://github.com/pytest-dev/pytest/issues/1953): 매개변수화된 픽스처를 덮어쓰면서 상위 픽스처 값도 재사용할 때 발생하던 오류를 수정했습니다.

  ```python
  # conftest.py
  import pytest

  @pytest.fixture(params=[1, 2])
  def foo(request):
      return request.param

  # test_foo.py
  import pytest

  @pytest.fixture
  def foo(foo):
      return foo * 2
  ```
- [#4984](https://github.com/pytest-dev/pytest/issues/4984): 데코레이터가 적용된 함수로 시작하는 모듈을 수집할 때, 데코레이터가 예외를 발생시키고 단언문 재작성이 활성화되어 있으면 `IndexError: list index out of range`와 함께 발생하던 내부 오류 크래시를 수정했습니다.
- [#7591](https://github.com/pytest-dev/pytest/issues/7591): [File](example/nonpython.md#non-python-tests)을 상속할 때 pylint가 더 이상 구현되지 않은 추상 메서드에 대해 불평하지 않을 것입니다.
- [#7628](https://github.com/pytest-dev/pytest/issues/7628): Windows에서 드라이브 문자가 없는 전체 경로(예: `c:\projects\tests\pytest.py` 대신 `\projects\tests\test.py`)를 pytest에 전달했을 때의 테스트 수집을 수정했습니다.
- [#7638](https://github.com/pytest-dev/pytest/issues/7638): `pytest-xdist`가 내부적으로 사용하는 옵션처럼, 경로처럼 보이지만 Windows에서 OS 수준의 구문 오류를 일으키는 명령줄 옵션의 처리를 수정했습니다.
- [#7742](https://github.com/pytest-dev/pytest/issues/7742): 잘못된 `exec`로 locals / globals에 접근할 때 발생하던 INTERNALERROR를 수정했습니다.

### 문서 개선

- [#1477](https://github.com/pytest-dev/pytest/issues/1477): faq.rst와 contents.rst에 있는 해당 참조를 제거했습니다.

### 사소한/내부 변경 사항

- [#7536](https://github.com/pytest-dev/pytest/issues/7536): 내부 `junitxml` 플러그인이 `xml.etree.ElementTree`를 사용하도록 재작성되었습니다. XML 요소의 어트리뷰트 순서가 다를 수 있습니다. 일부 불필요한 이스케이프는 더 이상 수행되지 않습니다.
- [#7587](https://github.com/pytest-dev/pytest/issues/7587): `more-itertools` 패키지에 대한 의존성이 제거되었습니다.
- [#7631](https://github.com/pytest-dev/pytest/issues/7631): [`capfd.readouterr()`](reference/reference.md#pytest.CaptureFixture.readouterr "pytest.CaptureFixture.readouterr")(및 유사한 메서드)의 결과 타입이 더 이상 네임드 튜플이 아니지만, 모든 면에서 네임드 튜플처럼 동작할 것입니다. 이는 기술적인 이유로 이루어졌습니다.
- [#7671](https://github.com/pytest-dev/pytest/issues/7671): 테스트를 수집할 때 pytest는 파이썬 객체(모듈, 클래스, 인스턴스)의 어트리뷰트를 검사하여 테스트 클래스와 함수를 찾습니다. 이 과정을 빠르게 하기 위해 이제 pytest는 [`python_classes`](reference/reference.md#confval-python_classes) 및 [`python_functions`](reference/reference.md#confval-python_functions) 설정 옵션을 참조하지 않고, 또 [`pytest_pycollect_makeitem`](reference/reference.md#std-hook-pytest_pycollect_makeitem) 훅을 사용하는 플러그인에 전달하지도 않고 내장 어트리뷰트(`__class__`, `__delattr__`, `__new__` 등)를 무시합니다.

## pytest 6.0.2 (2020-09-04)

### 버그 수정

- [#7148](https://github.com/pytest-dev/pytest/issues/7148): `--log-cli`로 인해 관련 없는 `print` 출력이 사라질 수 있던 문제를 수정했습니다.
- [#7672](https://github.com/pytest-dev/pytest/issues/7672): `caplog.set_level`을 두 번 이상 호출하면 로그 캡처 수준이 잘못 복원되던 문제를 수정했습니다.
- [#7686](https://github.com/pytest-dev/pytest/issues/7686): 매개변수화 목록이 비어 있을 때 `NotSetType.token`이 매개변수 ID로 사용되던 문제를 수정했습니다. pytest 6.0.0에서 발생한 회귀입니다.
- [#7707](https://github.com/pytest-dev/pytest/issues/7707): 여러 줄을 포함하는 일부 예외를 처리하거나 스타일이 여러 줄을 사용할 때(예를 들어 `--tb=line`) 발생하던 내부 오류를 수정했습니다.

## pytest 6.0.1 (2020-07-30)

### 버그 수정

- [#7394](https://github.com/pytest-dev/pytest/issues/7394): `Parser.add_option`에 빈 `help` 값을 전달하면 이제 `pytest --help` 실행 시 크래시하는 대신 받아들여집니다. `None`을 전달하면 더 유용한 정보를 담은 `TypeError`가 발생합니다.
- [#7558](https://github.com/pytest-dev/pytest/issues/7558): `pytest.mark.parametrize()`와 다른 내장 마크 `skip`, `skipif`, `xfail`, `usefixtures`, `filterwarnings`에 대한 pylint `not-callable` 린트를 수정했습니다.
- [#7559](https://github.com/pytest-dev/pytest/issues/7559): `TestReport.longrepr`이 문자열이 아닐 때 `TestReport.longreprtext`를 사용하는 플러그인(`pytest-html` 등)에서 발생한 회귀를 수정했습니다.
- [#7569](https://github.com/pytest-dev/pytest/issues/7569): `caplog.set_level()`을 호출한 후 정리 단계에서 로깅 캡처 핸들러의 수준이 초기화되지 않던 문제를 수정했습니다.

## pytest 6.0.0 (2020-07-28)

(**이 릴리스의 전체 변경 사항은 아래 6.0.0rc1 노트에서도 확인하세요**)

### 호환성을 깨는 변경 사항

- [#5584](https://github.com/pytest-dev/pytest/issues/5584): **PytestDeprecationWarning이 이제 기본적으로 오류입니다.**

  가능한 한 혼란을 줄이면서 사용 중단된 기능을 제거하려는 계획에 따라, `PytestDeprecationWarning` 타입의 모든 경고는 이제 경고 메시지 대신 오류를 발생시킵니다.

  **영향을 받는 기능은 pytest 6.1에서 실제로 제거될 예정이므로**, 기존 코드를 업데이트하는 방법은 문서의 [사용 중단과 제거](deprecations.md) 섹션을 참고하세요.

  pytest `6.0.X` 시리즈에서는 임시방편으로 `pytest.ini` 파일에 다음을 추가하여 오류를 다시 경고로 바꿀 수 있습니다:

  ```ini
  [pytest]
  filterwarnings =
      ignore::pytest.PytestDeprecationWarning
  ```

  그러나 이는 pytest `6.1`이 릴리스되면 더 이상 동작하지 않습니다.

  특정 기능의 제거에 대해 **우려되는 점이 있다면** [#5584](https://github.com/pytest-dev/pytest/issues/5584)에 댓글을 남겨 주세요.
- [#7472](https://github.com/pytest-dev/pytest/issues/7472): `_pytest._code.Frame`의 `exec_()` 및 `is_true()` 메서드가 제거되었습니다.

### 기능

- [#7464](https://github.com/pytest-dev/pytest/issues/7464): 색상 출력을 제어하는 [`NO_COLOR`](reference/reference.md#envvar-NO_COLOR) 및 [`FORCE_COLOR`](reference/reference.md#envvar-FORCE_COLOR) 환경 변수 지원을 추가했습니다.

### 개선

- [#7467](https://github.com/pytest-dev/pytest/issues/7467): `--log-file` CLI 옵션과 `log_file` ini 마커가 이제 필요하면 하위 디렉터리를 생성합니다.
- [#7489](https://github.com/pytest-dev/pytest/issues/7489): `match`가 얻은 문자열과 같지만 정규식으로는 매칭되지 않을 때 [`pytest.raises()`](reference/reference.md#pytest.raises "pytest.raises") 함수가 더 명확한 오류 메시지를 냅니다. 이 경우 정규식을 이스케이프하라고 제안합니다.

### 버그 수정

- [#7392](https://github.com/pytest-dev/pytest/issues/7392): `--runxfail`을 사용할 때 `@pytest.mark.skip`으로 건너뛴 테스트의 보고 위치를 수정했습니다.
- [#7491](https://github.com/pytest-dev/pytest/issues/7491): 오래된 임시 디렉터리를 확인하기 위한 락에 접근할 수 없는 경우 [`tmpdir`](reference/reference.md#std-fixture-tmpdir)과 [`tmp_path`](reference/reference.md#std-fixture-tmp_path)가 더 이상 오류를 발생시키지 않습니다.
- [#7517](https://github.com/pytest-dev/pytest/issues/7517): `capfd`로 캡처할 때 줄 끝 문자를 보존합니다.
- [#7534](https://github.com/pytest-dev/pytest/issues/7534): 실수로 변경되었던 `TracebackEntry.__str__`의 이전 형식을 복원했습니다.

### 문서 개선

- [#7422](https://github.com/pytest-dev/pytest/issues/7422): `usefixtures` 마크가 테스트에 픽스처를 적용할 수 있는 시점을 명확히 했습니다.
- [#7441](https://github.com/pytest-dev/pytest/issues/7441): 시작하기 가이드에 사용된 `-q` 옵션에 대한 참고 사항을 추가했습니다.

### 사소한/내부 변경 사항

- [#7389](https://github.com/pytest-dev/pytest/issues/7389): 픽스처 스코프 `package`는 더 이상 실험적 기능으로 간주되지 않습니다.

## pytest 6.0.0rc1 (2020-07-08)

### 호환성을 깨는 변경 사항

- [#1316](https://github.com/pytest-dev/pytest/issues/1316): `TestReport.longrepr`은 이제 항상 `ReprExceptionInfo`의 인스턴스입니다. 이전에는 테스트가 `pytest.fail(..., pytrace=False)`로 실패하면 `str`이었습니다.
- [#5965](https://github.com/pytest-dev/pytest/issues/5965): 수집 중에, 그리고 `conftest.py` 파일을 테스트 파일 경로와 매칭할 때 심볼릭 링크를 더 이상 해석하지 않습니다.

  현재 디렉터리에 대해, 그리고 수집 중에 심볼릭 링크를 해석하는 동작은 3.9.0에서 버그 수정으로 도입되었지만, 실제로는 Windows에서 유감스러운 결과를, 다른 플랫폼에서는 뜻밖의 결과를 낳은 새로운 기능입니다.

  팀은 심볼릭 링크 해석을 아예 하지 않는 쪽으로 물러서기로 결정했으며, 앞으로 더 견고한 해결책과 함께 이를 재검토할 계획입니다(자세한 내용은 [#6523](https://github.com/pytest-dev/pytest/pull/6523)의 논의를 참고하세요).

  이로 인해 이 기능을 사용하던 테스트 스위트가 깨질 수 있습니다. 해결 방법은 이전에 가능했던 것처럼 일부 파일/트리에만 심볼릭 링크를 만드는 것이 아니라 전체 테스트 트리에 대한 심볼릭 링크를 만드는 것입니다.
- [#6505](https://github.com/pytest-dev/pytest/issues/6505): `Testdir.run().parseoutcomes()`는 이제 항상 파싱된 명사를 복수형으로 반환합니다.

  원래 `parseoutcomes()`는 항상 명사를 복수형으로 반환했지만, 항목이 하나일 때 단수형(`1 warning` 또는 `1 error`)을 사용하여 터미널 요약을 개선하려던 변경이 `parseoutcomes()`가 반환하는 키를 바꾸어 의도치 않은 회귀를 일으켰습니다.

  이제 API는 항상 복수형을 반환하도록 보장하므로 다음과 같은 호출은:

  ```python
  result = testdir.runpytest()
  result.assert_outcomes(error=1)
  ```

  다음과 같이 변경해야 합니다:

  ```python
  result = testdir.runpytest()
  result.assert_outcomes(errors=1)
  ```
- [#6903](https://github.com/pytest-dev/pytest/issues/6903): 이제 `os.dup()` 함수가 존재한다고 가정합니다. 우리가 아는 한 지원되는 Python 3 구현 중 이를 제공하지 않는 것은 없습니다.
- [#7040](https://github.com/pytest-dev/pytest/issues/7040): `-k`는 더 이상 테스트 세션 루트 밖에 있는 디렉터리의 이름과 매칭하지 않습니다.

  또한 `pytest.Package.name`은 이제 전체 경로가 아니라 패키지의 `__init__.py` 파일이 들어 있는 디렉터리의 이름일 뿐입니다. 이는 다른 노드의 이름이 지정되는 방식과 일관되며, `-k`가 테스트 스위트를 포함하는 모든 디렉터리와 매칭되던 이유 중 하나이기도 합니다.
- [#7122](https://github.com/pytest-dev/pytest/issues/7122): `-m` 및 `-k` 옵션에 주어진 표현식은 더 이상 Python의 [`eval()`](../python/builtins/functions.md#eval "(python에서)")을 사용하여 평가되지 않습니다. 이 형식은 `or`, `and`, `not`, 괄호, 그리고 매칭할 일반 식별자를 지원합니다. Python 상수, 키워드 또는 기타 연산자는 더 이상 다르게 평가되지 않습니다.
- [#7135](https://github.com/pytest-dev/pytest/issues/7135): Pytest는 이제 `py` 라이브러리의 것을 사용하는 대신 자체 `TerminalWriter` 클래스를 사용합니다. 플러그인은 일반적으로 `TerminalReporter.writer`, `TerminalReporter.write()`(및 유사한 메서드) 또는 `_pytest.config.create_terminal_writer()`를 통해 이 클래스에 접근합니다.

  다음과 같은 호환성이 깨지는 변경이 이루어졌습니다:

  - 출력(`write()` 메서드 등)이 더 이상 암묵적으로 플러시되지 않으며, 기반 파일의 플러시 동작을 따릅니다. 명시적으로 플러시하려면(예를 들어 줄 끝이 출력되기 전에 출력을 표시하려면) `write(flush=True)` 또는 `terminal_writer.flush()`를 사용하세요.
  - 명시적인 Windows 콘솔 지원이 제거되고 colorama 라이브러리에 위임되었습니다.
  - `bytes` 쓰기 지원이 제거되었습니다.
  - `reline` 메서드와 `chars_on_current_line` 프로퍼티가 제거되었습니다.
  - `stringio`와 `encoding` 인수가 제거되었습니다.
  - 파일 대신 콜러블을 전달하는 지원이 제거되었습니다.
- [#7224](https://github.com/pytest-dev/pytest/issues/7224): 로깅 플러그인이 설정하며 공개용으로 의도된 적이 없는 `item.catch_log_handler` 및 `item.catch_log_handlers` 어트리뷰트를 더 이상 사용할 수 없습니다.

  사용 중단된 `--no-print-logs` 옵션과 `log_print` ini 옵션이 제거되었습니다. 대신 `--show-capture`를 사용하세요.
- [#7226](https://github.com/pytest-dev/pytest/issues/7226): `pytest.Function.__init__`에서 사용되지 않는 `args` 매개변수를 제거했습니다.
- [#7418](https://github.com/pytest-dev/pytest/issues/7418): `pytest_doctest_prepare_content` 훅 명세를 제거했습니다. 이 훅은 적어도 10년 동안 pytest에 의해 호출된 적이 없습니다.
- [#7438](https://github.com/pytest-dev/pytest/issues/7438): 내부 `_pytest._code.source`에 몇 가지 변경이 이루어졌으며, 이를 사용하고 있을 수 있는 플러그인 작성자를 위해 여기에 나열합니다:

  - `Source()`의 `deindent` 인수가 제거되었으며, 이제 항상 true입니다.
  - `Source()`에 인수를 전달하지 않거나 여러 개 전달하는 지원이 제거되었습니다.
  - `Source`를 `str`과 비교하는 지원이 제거되었습니다.
  - `Source.isparseable()` 및 `Source.putaround()` 메서드가 제거되었습니다.
  - `Source.compile()` 메서드와 `_pytest._code.compile()` 함수가 제거되었습니다. 대신 일반 `compile()`을 사용하세요.
  - `_pytest._code.source.getsource()` 함수가 제거되었습니다. 대신 `Source()`를 직접 사용하세요.

### 사용 중단

- [#7210](https://github.com/pytest-dev/pytest/issues/7210): `-k`의 특수 구문 `-k '-expr'`이 사용 중단되었습니다. 대신 `-k 'not expr'`을 사용하세요.

  `-k`의 특수 구문 `-k 'expr:'`이 사용 중단되었습니다. 이를 사용하고 있고 대체 수단을 원하면 이슈를 열어 주세요.
- [#4049](https://github.com/pytest-dev/pytest/issues/4049): `pytest_warning_captured`가 `pytest_warning_recorded` 훅으로 대체되어 사용 중단되었습니다.

### 기능

- [#1556](https://github.com/pytest-dev/pytest/issues/1556): pytest는 이제 설정을 위한 `pyproject.toml` 파일을 지원합니다.

  설정 옵션은 다른 형식에서 사용할 수 있는 것과 비슷하지만, pytest가 인식하려면 `[tool.pytest.ini_options]` 테이블에 정의해야 합니다:

  ```toml
  # pyproject.toml
  [tool.pytest.ini_options]
  minversion = "6.0"
  addopts = "-ra -q"
  testpaths = [
      "tests",
      "integration",
  ]
  ```

  자세한 내용은 [문서](reference/customize.md#config-file-formats)에서 확인할 수 있습니다.
- [#3342](https://github.com/pytest-dev/pytest/issues/3342): pytest는 이제 인라인 타입 어노테이션을 포함하며 이를 사용자 프로그램에 노출합니다. 내부 코드뿐만 아니라 사용자용 API의 대부분을 다룹니다.

  테스트에 mypy 같은 타입 검사기를 실행하고 있다면 잘못된 사용을 나타내는 타입 오류를 발견하기 시작할 수 있습니다. 잘못되었다고 생각되는 오류를 만나면 이슈로 알려 주세요.

  타입은 mypy 버전 0.780을 기준으로 개발되었습니다. 0.750 이전 버전은 동작하지 않는 것으로 알려져 있습니다. 최신 버전을 사용하는 것이 좋습니다. 다른 타입 검사기도 동작할 수 있지만, 아직 pytest가 공식적으로 동작을 검증하지는 않았습니다.
- [#4049](https://github.com/pytest-dev/pytest/issues/4049): 내부 `pytest` 경고 플러그인이 캡처한 경고에 대한 정보를 전달하는 `pytest_warning_recorded`라는 새로운 훅을 도입했습니다.

  이 훅은 사용 중단되어 향후 릴리스에서 제거될 `pytest_warning_captured`를 대체하기 위한 것입니다.
- [#6471](https://github.com/pytest-dev/pytest/issues/6471): 새로운 명령줄 플래그:

  - `--no-header`: 플랫폼, 버전, 플러그인을 포함하는 초기 헤더를 비활성화합니다.
  - `--no-summary`: 경고를 포함하는 최종 테스트 요약을 비활성화합니다.
- [#6856](https://github.com/pytest-dev/pytest/issues/6856): 설정 INI 파일에서 알 수 없는 키를 읽으면 이제 경고가 표시됩니다.

  이러한 경고를 오류로 취급하는 `--strict-config` 플래그가 추가되었습니다.
- [#6906](https://github.com/pytest-dev/pytest/issues/6906): 터미널 출력에서 코드 강조 표시를 활성화/비활성화하는 `--code-highlight` 명령줄 옵션을 추가했습니다.
- [#7245](https://github.com/pytest-dev/pytest/issues/7245): [`importlib`](../python/library/importlib.md#module-importlib "(python에서)")를 사용하여 테스트 모듈을 임포트하는 새로운 `--import-mode=importlib` 옵션입니다.

  전통적으로 pytest는 테스트 모듈을 임포트하기 위해 `sys.path`를 변경하면서 `__import__`를 사용했습니다(부작용으로 `sys.modules`도 변경됩니다). 이 방식은 동작하지만, 패키지에 속하지 않은 테스트 모듈이 고유한 이름을 가져야 한다(`sys.modules`에 고유한 이름으로 존재해야 하므로)는 등의 여러 단점이 있습니다.

  `--import-mode=importlib`는 pytest가 `sys.path`나 `sys.modules`를 전혀 변경할 필요가 없는 `importlib`의 더 세분화된 임포트 메커니즘을 사용하여 이전 모드의 단점을 상당 부분 없앱니다.

  향후 버전에서 `--import-mode=importlib`를 기본값으로 만들 예정이므로, 사용자는 새 모드를 사용해 보고 이슈 [#7245](https://github.com/pytest-dev/pytest/issues/7245)에 (긍정적이든 부정적이든) 피드백을 제공해 주시기 바랍니다.

  이 옵션에 대한 자세한 내용은 [문서](explanation/pythonpath.md#import-modes)에서 읽을 수 있습니다.
- [#7305](https://github.com/pytest-dev/pytest/issues/7305): 새로운 `required_plugins` 설정 옵션으로 pytest 실행에 필요한 플러그인 목록을 버전 정보와 함께 지정할 수 있습니다. pytest를 실행할 때 필수 플러그인을 찾을 수 없으면 오류가 발생합니다.

### 개선

- [#4375](https://github.com/pytest-dev/pytest/issues/4375): `pytest` 명령은 이제 `pytest`의 출력이 파이프로 연결되고 연결된 프로그램이 파이프를 닫을 때(흔한 예로 `less`와 `head`) stderr에 출력되는 `BrokenPipeError` 오류 메시지를 억제합니다.
- [#4391](https://github.com/pytest-dev/pytest/issues/4391): 테스트 소요 시간 측정의 정밀도를 개선했습니다. `CallInfo` 항목에는 이제 `time.perf_counter()`를 사용하여 생성되는 새로운 `<CallInfo>.duration` 어트리뷰트가 있습니다. 이 어트리뷰트는 `<TestReport>.duration` 어트리뷰트를 채우는 데 사용되며, 이는 이전의 `<CallInfo>.stop - <CallInfo>.start`보다 정확합니다(이들은 `time.time()`에 기반하기 때문입니다).
- [#4675](https://github.com/pytest-dev/pytest/issues/4675): 데이터클래스와 `attrs` 클래스의 확장 비교가 이제 재귀적으로 이루어집니다.
- [#6285](https://github.com/pytest-dev/pytest/issues/6285): 주어진 이름의 픽스처를 반환할 수 없을 때 `request.getfixturevalue()`(여기서 `request`는 `FixtureRequest` 픽스처)가 발생시키는 `pytest.FixtureLookupError` 예외를 노출했습니다.
- [#6433](https://github.com/pytest-dev/pytest/issues/6433): 로깅 호출에서 메시지를 서식화하는 중 오류가 발생하면, 예를 들어 `logging.warning("oh no!: %s: %s", "first")`(두 번째 인수가 빠짐)에서 pytest는 이제 오류를 전파하며, 이로 인해 테스트가 실패할 가능성이 높습니다.

  이전에는 이러한 실수가 stderr에 오류를 출력하게 했는데, 통과하는 테스트에서는 기본적으로 표시되지 않습니다. 이 변경으로 테스트 중에 실수가 드러나게 됩니다.

  `logging.raiseExceptions = False`를 설정하여 이 동작을 일시적으로 또는 영구적으로 억제할 수 있습니다.
- [#6817](https://github.com/pytest-dev/pytest/issues/6817): 명령줄 옵션 도움말 텍스트의 명시적인 줄 바꿈이 보존되어, 플러그인이 사용자에게 표시되는 도움말을 더 잘 제어할 수 있습니다.
- [#6940](https://github.com/pytest-dev/pytest/issues/6940): `--duration` 옵션을 사용할 때 터미널 메시지 출력이 이제 숨겨진 항목의 수와 소요 시간을 더 정확하게 나타냅니다.
- [#6991](https://github.com/pytest-dev/pytest/issues/6991): 수집된 파일이 훅의 보고(예: `--lf`의 상태) 뒤에 표시됩니다.
- [#7091](https://github.com/pytest-dev/pytest/issues/7091): `--capture=fd` 또는 `capfd` 및 `capfdbinary` 픽스처를 통해 `fd` 캡처를 사용할 때 파일 디스크립터(0, 1, 2)를 복제할 수 없더라도 FD 캡처가 계속 수행됩니다. 이전에는 이 경우 파일 디스크립터에 직접 쓰는 것이 실패하거나 유실되었습니다.
- [#7119](https://github.com/pytest-dev/pytest/issues/7119): `--basetemp` 인수가 비어 있거나, 현재 작업 디렉터리이거나, 상위 디렉터리 중 하나이면 오류와 함께 종료합니다. 이 인수로 전달된 디렉터리는 모두 비워지므로 우발적인 데이터 손실을 방지하기 위한 것입니다.
- [#7128](https://github.com/pytest-dev/pytest/issues/7128): `pytest --version`은 이제 pytest 버전만 표시하고, `pytest --version --version`은 플러그인을 포함한 더 상세한 정보를 표시합니다. 이는 다른 도구가 `--version`을 표시하는 방식과 더 일관됩니다.
- [#7133](https://github.com/pytest-dev/pytest/issues/7133): [`caplog.set_level()`](reference/reference.md#pytest.LogCaptureFixture.set_level "pytest.LogCaptureFixture.set_level")은 이제 CLI 또는 설정 파일로 설정된 모든 [`log_level`](reference/reference.md#confval-log_level)을 재정의합니다.
- [#7159](https://github.com/pytest-dev/pytest/issues/7159): [`caplog.set_level()`](reference/reference.md#pytest.LogCaptureFixture.set_level "pytest.LogCaptureFixture.set_level")과 [`caplog.at_level()`](reference/reference.md#pytest.LogCaptureFixture.at_level "pytest.LogCaptureFixture.at_level")은 더 이상 *캡처된 로그 보고* 보고서 섹션에 표시되는 로그의 수준에 영향을 주지 않습니다.
- [#7348](https://github.com/pytest-dev/pytest/issues/7348): 데이터클래스 / attrs의 비교 단언문에 대한 재귀적 diff 보고를 개선했습니다.
- [#7385](https://github.com/pytest-dev/pytest/issues/7385): `--junitxml`은 이제 준비(setup) 및 정리(teardown) 중의 실패에 대해 `message` XML 어트리뷰트에 예외 원인을 포함합니다.

  이전:

  ```xml
  <error message="test setup failure">
  ```

  현재:

  ```xml
  <error message="failed on setup with &quot;ValueError: Some error during setup&quot;">
  ```

### 버그 수정

- [#1120](https://github.com/pytest-dev/pytest/issues/1120): 여러 pytest 인스턴스가 병렬로 실행될 때 [`tmpdir`](reference/reference.md#std-fixture-tmpdir)의 디렉터리가 제대로 제거되지 않던 문제를 수정했습니다.
- [#4583](https://github.com/pytest-dev/pytest/issues/4583): [`eval()`](../python/builtins/functions.md#eval "(python에서)")을 호출하는 마커 표현식(`-m`)이 예외를 발생시킬 때 크래시를 방지하고 사용자 친화적인 오류를 제공합니다.
- [#4677](https://github.com/pytest-dev/pytest/issues/4677): SKIPPED 테스트에 대해 요약 보고에 표시되는 경로가 이제 항상 상대 경로입니다. 이전에는 때때로 절대 경로였습니다.
- [#5456](https://github.com/pytest-dev/pytest/issues/5456): [`tmp_path`](reference/reference.md#std-fixture-tmp_path)와 [`tmpdir`](reference/reference.md#std-fixture-tmpdir)이 생성한 폴더에 대한 접근을 제어하는 락 파일을 제거하려 할 때 발생할 수 있는 경쟁 조건을 수정했습니다.
- [#6240](https://github.com/pytest-dev/pytest/issues/6240): 수집 단계의 로깅으로 인해 로그 메시지가 stderr에 중복 출력되던 문제를 수정했습니다.
- [#6428](https://github.com/pytest-dev/pytest/issues/6428): 세션 시작 이후 현재 작업 디렉터리가 변경된 경우에도 오류 메시지에 나타나는 경로가 이제 올바릅니다.
- [#6755](https://github.com/pytest-dev/pytest/issues/6755): Windows에서 [`tmpdir`](reference/reference.md#std-fixture-tmpdir) 안에 생성된 260자보다 긴 경로의 삭제를 지원합니다.
- [#6871](https://github.com/pytest-dev/pytest/issues/6871): [`capsysbinary`](reference/reference.md#std-fixture-capsysbinary)를 사용할 때 캡처된 출력과 관련된 크래시를 수정했습니다.
- [#6909](https://github.com/pytest-dev/pytest/issues/6909): `@pytest.mark.parametrize`의 모든 인수를 함수 시그니처에 명시적으로 정의하도록 요구했던 [#6330](https://github.com/pytest-dev/pytest/pull/6330)의 변경을 되돌렸습니다.

  원래 변경의 의도는 의도치 않은/뜻밖의 동작이라고 여겨진 것을 제거하는 것이었지만, 많은 사람이 이에 의존하고 있음이 드러나 해당 제한을 되돌렸습니다.
- [#6910](https://github.com/pytest-dev/pytest/issues/6910): `--reportlog` 옵션을 사용하는 동안 플러그인이 알 수 없는 stats를 반환할 때 발생하던 크래시를 수정했습니다.
- [#6924](https://github.com/pytest-dev/pytest/issues/6924): `unittest.IsolatedAsyncioTestCase`가 실제로 await되도록 보장합니다.
- [#6925](https://github.com/pytest-dev/pytest/issues/6925): `TerminalRepr` 인스턴스가 다시 해시 가능하도록 수정했습니다.
- [#6947](https://github.com/pytest-dev/pytest/issues/6947): 테스트 실패 시 [`unittest.TestCase.addCleanup()`](../python/library/unittest.md#unittest.TestCase.addCleanup "(python에서)")으로 등록한 함수가 호출되지 않던 회귀를 수정했습니다.
- [#6951](https://github.com/pytest-dev/pytest/issues/6951): 사용 중단된 `TerminalReporter.writer` 어트리뷰트를 사용자가 계속 설정할 수 있도록 허용합니다.
- [#6956](https://github.com/pytest-dev/pytest/issues/6956): pytest가 `ConftestImportFailure` 트레이스백을 stdout에 출력하지 않도록 했습니다.
- [#6991](https://github.com/pytest-dev/pytest/issues/6991): pytest 5.4부터 `--lf`가 너무 많이 필터링하던 회귀를 수정했습니다.
- [#6992](https://github.com/pytest-dev/pytest/issues/6992): pytest-xdist를 깨뜨리므로 “tmpdir: clean up indirection via config for factories” [#6767](https://github.com/pytest-dev/pytest/issues/6767)을 되돌렸습니다.
- [#7061](https://github.com/pytest-dev/pytest/issues/7061): yield를 사용하는 픽스처가 값을 yield하지 못하면 크래시하는 대신 테스트 준비 오류를 보고합니다.
- [#7076](https://github.com/pytest-dev/pytest/issues/7076): SKIPPED 보고에서 `@pytest.mark.skip`으로 건너뛴 파일의 경로가 이제 호출 디렉터리를 기준으로 한 상대 경로입니다. 이전에는 루트 디렉터리를 기준으로 했습니다.
- [#7110](https://github.com/pytest-dev/pytest/issues/7110): 회귀를 수정했습니다. `asyncbase.TestCase` 테스트가 다시 올바르게 실행됩니다.
- [#7126](https://github.com/pytest-dev/pytest/issues/7126): Python을 `-bb` 플래그와 함께 호출했을 때 bytes 값을 `parametrize` 매개변수로 사용해도 이제 `--setup-show`가 오류를 발생시키지 않습니다.
- [#7143](https://github.com/pytest-dev/pytest/issues/7143): [`pytest.File.from_parent`](reference/reference.md#pytest.nodes.Node.from_parent "_pytest.nodes.Node.from_parent")가 추가 키워드 인수를 생성자로 전달하도록 수정했습니다.
- [#7145](https://github.com/pytest-dev/pytest/issues/7145): `__getattribute__` 메서드가 잘못된 클래스가 실패 시 올바르게 표시됩니다.
- [#7150](https://github.com/pytest-dev/pytest/issues/7150): `ConfTestImportFailure`가 발생할 때 근본적인 예외가 가려지지 않도록 했습니다.
- [#7180](https://github.com/pytest-dev/pytest/issues/7180): 로캘과 다르게 인코딩된 파일에 대한 `_is_setup_py`를 수정했습니다.
- [#7215](https://github.com/pytest-dev/pytest/issues/7215): `--pdb`와 함께 실행하면 건너뛴 테스트에 대해 [`unittest.TestCase.tearDown()`](../python/library/unittest.md#unittest.TestCase.tearDown "(python에서)")이 호출되던 회귀를 수정했습니다.
- [#7253](https://github.com/pytest-dev/pytest/issues/7253): `pytest.fixture(func)`처럼 `pytest.fixture`를 함수에 직접 사용할 때 `autouse` 또는 `params` 인수도 전달하면, 이제 함수가 무시되지 않고 픽스처로 표시됩니다.
- [#7360](https://github.com/pytest-dev/pytest/issues/7360): 정확히 같은 문자열이 사용되지만 서로 다른 전역 값을 참조하는 드문 상황에서 `pytest.mark.skipif`와 `pytest.mark.xfail`에 전달된 문자열 표현식이 잘못 평가될 수 있던 문제를 수정했습니다.
- [#7383](https://github.com/pytest-dev/pytest/issues/7383): 코드베이스 전반의 예외 원인을 수정했습니다. 즉, 예외를 감쌀 때 `raise new_exception from old_exception`을 사용합니다.

### 문서 개선

- [#7202](https://github.com/pytest-dev/pytest/issues/7202): 개발 가이드가 이제 문서의 기여 섹션과 GitHub의 `RELEASING.rst`로 연결됩니다.
- [#7233](https://github.com/pytest-dev/pytest/issues/7233): `--strict`와 `--strict-markers`, 그리고 후자를 선호한다는 점에 대한 참고 사항을 추가했습니다.
- [#7345](https://github.com/pytest-dev/pytest/issues/7345): 픽스처에 대한 간접 매개변수화와 마커를 설명합니다.

### 사소한/내부 변경 사항

- [#7035](https://github.com/pytest-dev/pytest/issues/7035): `_pytest.python.Function`의 `originalname` 어트리뷰트가 이제 명시적으로 제공되지 않으면 `name`을 기본값으로 하며 항상 설정됩니다.
- [#7264](https://github.com/pytest-dev/pytest/issues/7264): `wcwidth` 패키지에 대한 의존성이 제거되었습니다.
- [#7291](https://github.com/pytest-dev/pytest/issues/7291): `py.iniconfig`를 [iniconfig](https://pypi.org/project/iniconfig)로 교체했습니다.
- [#7295](https://github.com/pytest-dev/pytest/issues/7295): `src/_pytest/config/__init__.py`가 이제 경고를 보고할 때 `sys.stderr.write` 대신 `warnings` 모듈을 사용합니다.
- [#7356](https://github.com/pytest-dev/pytest/issues/7356): 이전 `pytest-xdist`에서 유래한 사용 중단된 용어 *slave*의 마지막 내부 사용을 제거했습니다.
- [#7357](https://github.com/pytest-dev/pytest/issues/7357): 이제 `py`>=1.8.2가 필요합니다.

## pytest 5.4.3 (2020-06-02)

### 버그 수정

- [#6428](https://github.com/pytest-dev/pytest/issues/6428): 세션 시작 이후 현재 작업 디렉터리가 변경된 경우에도 오류 메시지에 나타나는 경로가 이제 올바릅니다.
- [#6755](https://github.com/pytest-dev/pytest/issues/6755): Windows에서 tmpdir 안에 생성된 260자보다 긴 경로의 삭제를 지원합니다.
- [#6956](https://github.com/pytest-dev/pytest/issues/6956): pytest가 ConftestImportFailure 트레이스백을 stdout에 출력하지 않도록 했습니다.
- [#7150](https://github.com/pytest-dev/pytest/issues/7150): `ConfTestImportFailure`가 발생할 때 근본적인 예외가 가려지지 않도록 했습니다.
- [#7215](https://github.com/pytest-dev/pytest/issues/7215): `--pdb`와 함께 실행하면 건너뛴 테스트에 대해 `unittest.TestCase` 서브클래스의 `tearDown` 메서드가 호출되던 회귀를 수정했습니다.

## pytest 5.4.2 (2020-05-08)

### 버그 수정

- [#6871](https://github.com/pytest-dev/pytest/issues/6871): [`capsysbinary 픽스처`](reference/reference.md#std-fixture-capsysbinary)를 사용할 때 캡처된 출력과 관련된 크래시를 수정했습니다.
- [#6924](https://github.com/pytest-dev/pytest/issues/6924): `unittest.IsolatedAsyncioTestCase`가 실제로 await되도록 보장합니다.
- [#6925](https://github.com/pytest-dev/pytest/issues/6925): TerminalRepr 인스턴스가 다시 해시 가능하도록 수정했습니다.
- [#6947](https://github.com/pytest-dev/pytest/issues/6947): 테스트 실패 시 `TestCase.addCleanup`으로 등록한 함수가 호출되지 않던 회귀를 수정했습니다.
- [#6951](https://github.com/pytest-dev/pytest/issues/6951): 사용 중단된 `TerminalReporter.writer` 어트리뷰트를 사용자가 계속 설정할 수 있도록 허용합니다.
- [#6992](https://github.com/pytest-dev/pytest/issues/6992): pytest-xdist를 깨뜨리므로 “tmpdir: clean up indirection via config for factories” #6767을 되돌렸습니다.
- [#7110](https://github.com/pytest-dev/pytest/issues/7110): 회귀를 수정했습니다. `asyncbase.TestCase` 테스트가 다시 올바르게 실행됩니다.
- [#7143](https://github.com/pytest-dev/pytest/issues/7143): `File.from_parent`가 추가 키워드 인수를 생성자로 전달하도록 수정했습니다.
- [#7145](https://github.com/pytest-dev/pytest/issues/7145): `__getattribute__` 메서드가 잘못된 클래스가 실패 시 올바르게 표시됩니다.
- [#7180](https://github.com/pytest-dev/pytest/issues/7180): 로캘과 다르게 인코딩된 파일에 대한 `_is_setup_py`를 수정했습니다.

## pytest 5.4.1 (2020-03-13)

### 버그 수정

- [#6909](https://github.com/pytest-dev/pytest/issues/6909): `@pytest.mark.parametrize`의 모든 인수를 함수 시그니처에 명시적으로 정의하도록 요구했던 [#6330](https://github.com/pytest-dev/pytest/pull/6330)의 변경을 되돌렸습니다.

  원래 변경의 의도는 의도치 않은/뜻밖의 동작이라고 여겨진 것을 제거하는 것이었지만, 많은 사람이 이에 의존하고 있음이 드러나 해당 제한을 되돌렸습니다.
- [#6910](https://github.com/pytest-dev/pytest/issues/6910): `--reportlog` 옵션을 사용하는 동안 플러그인이 알 수 없는 stats를 반환할 때 발생하던 크래시를 수정했습니다.

## pytest 5.4.0 (2020-03-12)

### 호환성을 깨는 변경 사항

- [#6316](https://github.com/pytest-dev/pytest/issues/6316): `-k EXPRESSION`과 테스트 이름의 매칭이 이제 대소문자를 구분하지 않습니다.
- [#6443](https://github.com/pytest-dev/pytest/issues/6443): `-p`로 지정한 플러그인은 이제 내부 플러그인 이후에 로드되며, 그 결과 해당 훅이 내부 훅보다 *먼저* 호출됩니다.

  이로써 `-p`의 동작이 `PYTEST_PLUGINS`와 일관되게 됩니다.
- [#6637](https://github.com/pytest-dev/pytest/issues/6637): 오래전에 사용 중단된 `pytest_itemstart` 훅을 제거했습니다.

  이 훅은 사용 중단으로 표시되었으며, 이제 10년 넘게 pytest에 의해 호출조차 되지 않았습니다.
- [#6673](https://github.com/pytest-dev/pytest/issues/6673): 오류 diff에서 “+/-“의 의미를 뒤집어 바로잡았습니다. “-“는 기대한 것이 결과에 없음을 의미하고, “+”는 결과에 예상치 못한 추가 항목이 있음을 의미합니다.
- [#6737](https://github.com/pytest-dev/pytest/issues/6737): `FixtureDef`의 `cached_result` 어트리뷰트는 이제 결과를 사용할 수 없을 때 삭제되는 대신 `None`으로 설정됩니다.

  예를 들어 `pytest_fixture_post_finalizer` 훅 구현에서처럼 플러그인이 `hasattr(fixturedef, 'cached_result')` 같은 검사를 수행한다면, 이를 `fixturedef.cached_result is not None`으로 바꾸세요. 어트리뷰트를 `del`한다면 대신 `None`으로 설정하세요.

### 사용 중단

- [#3238](https://github.com/pytest-dev/pytest/issues/3238): `--no-print-logs` 옵션은 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. `--no-print-logs`를 사용하고 있다면 `--show-capture`를 사용해 보고 피드백을 제공해 주세요.

  `--show-capture` 명령줄 옵션은 `pytest 3.5.0`에서 추가되었으며, 테스트가 실패할 때 캡처된 출력을 표시하는 방법을 `no`, `stdout`, `stderr`, `log` 또는 `all`(기본값)로 지정할 수 있습니다.
- [#571](https://github.com/pytest-dev/pytest/issues/571): 사용되지 않고 깨져 있던 `pytest_collect_directory` 훅을 사용 중단했습니다. 이 훅은 2010년에 `Directory` 수집기가 제거된 이후로 맞지 않는 상태였고, 수집이 테스트 실행에서 분리되자마자 부정확하고 사용할 수 없게 되었습니다.
- [#5975](https://github.com/pytest-dev/pytest/issues/5975): `Nodes`에 대해 생성자를 직접 사용하는 것을 사용 중단했습니다.

  대신 이제 `Node.from_parent`를 통해 생성됩니다.

  이 과도기적 메커니즘은 더 통제된 생성/설정 패턴을 강제함으로써, 매우 심하게 얽혀 있는 `Node` 관계를 풀 수 있게 해 줍니다.

  이 변경의 일환으로 session/config는 이미 허용되지 않는 매개변수이며, 세부 사항을 작업하면서 몇 가지를 더 허용하지 않아야 할 수도 있습니다.

  서브클래스가 `Nodes`의 생성을 확장하려는 경우 `super().from_parent`를 사용해야 합니다.
- [#6779](https://github.com/pytest-dev/pytest/issues/6779): `TerminalReporter.writer` 어트리뷰트는 사용 중단되었으며 더 이상 사용해서는 안 됩니다. 이는 의도치 않게 해당 플러그인의 공개 API 일부로 노출되었으며, 플러그인을 `py.io.TerminalWriter`에 지나치게 결합시킵니다.

### 기능

- [#4597](https://github.com/pytest-dev/pytest/issues/4597): 테스트 출력을 실시간으로 출력하면서 캡처도 할 수 있는 새로운 [–capture=tee-sys](how-to/capture-stdout-stderr.md#capture-method) 옵션입니다.
- [#5712](https://github.com/pytest-dev/pytest/issues/5712): 이제 `@pytest.mark.parametrize`의 모든 인수는 함수 시그니처에 또는 `indirect`를 통해 명시적으로 선언해야 합니다. 이전에는 같은 이름의 픽스처가 존재하면 인수를 생략할 수 있었는데, 이는 단지 구현상의 우연이었으며 API의 일부로 의도된 것이 아니었습니다.
- [#6454](https://github.com/pytest-dev/pytest/issues/6454): `-r`의 기본값을 `fE`로 변경했습니다. 이는 [짧은 테스트 요약](how-to/output.md#pytest-detailed-failed-tests-usage)에 실패와 오류를 표시합니다. `-rN`을 사용하여 이를 비활성화할 수 있습니다(이전 동작).
- [#6469](https://github.com/pytest-dev/pytest/issues/6469): [`junit_logging`](reference/reference.md#confval-junit_logging) 옵션에 새로운 옵션 `log`, `out-err`, `all`이 추가되었습니다.
- [#6834](https://github.com/pytest-dev/pytest/issues/6834): 경고 요약을 읽기 쉽게 표시하기 위해 지나치게 많은 경고 요약이 이제 파일별로 접힙니다.

### 개선

- [#1857](https://github.com/pytest-dev/pytest/issues/1857): `pytest.mark.parametrize`가 다시 `ids`에 정수를 받아 문자열로 변환합니다.
- [#449](https://github.com/pytest-dev/pytest/issues/449): XPASSED 테스트가 있으면 “yellow”를 기본 색상으로 사용합니다.
- [#4639](https://github.com/pytest-dev/pytest/issues/4639): “A warning is now issued when assertions are made for `None`”을 되돌렸습니다.

  이 경고는 처음 기대했던 것보다 유용하지 않았고 거짓 양성 사례도 꽤 많았습니다.
- [#5686](https://github.com/pytest-dev/pytest/issues/5686): `tmpdir_factory.mktemp`는 이제 절대 경로나 정규화되지 않은 경로가 주어지면 실패합니다.
- [#5984](https://github.com/pytest-dev/pytest/issues/5984): `pytest_warning_captured` 훅은 이제 경고를 생성한 코드 위치를 담은 `location` 매개변수를 받습니다.
- [#6213](https://github.com/pytest-dev/pytest/issues/6213): pytester: `testdir` 픽스처가 내부 실행에 대해 `monkeypatch` 픽스처의 환경 설정을 존중합니다.
- [#6247](https://github.com/pytest-dev/pytest/issues/6247): 수집 오류에서도 `--fulltrace`가 적용됩니다.
- [#6384](https://github.com/pytest-dev/pytest/issues/6384): `--showlocals`가 `--tb=short`와도 함께 동작하도록 했습니다.
- [#6653](https://github.com/pytest-dev/pytest/issues/6653): [`LineMatcher`](reference/reference.md#pytest.LineMatcher "pytest.LineMatcher")의 [`fnmatch_lines()`](reference/reference.md#pytest.LineMatcher.fnmatch_lines "pytest.LineMatcher.fnmatch_lines")와 [`re_match_lines()`](reference/reference.md#pytest.LineMatcher.re_match_lines "pytest.LineMatcher.re_match_lines")에서 줄을 연속적으로 매칭하는 지원을 추가했습니다.
- [#6658](https://github.com/pytest-dev/pytest/issues/6658): `pygments`가 설치되어 있으면 이제 트레이스백에서 코드가 강조 표시됩니다.

  향후 `pygments`를 일반 의존성으로 만들 계획이므로, 사용자는 환경에 `pygments`를 설치하고 피드백을 제공해 주시기 바랍니다.
- [#6795](https://github.com/pytest-dev/pytest/issues/6795): 잘못된 `-o` 옵션에 대한 사용법 오류 메시지를 개선했습니다.
- [#759](https://github.com/pytest-dev/pytest/issues/759): `pytest.mark.parametrize`가 `ids`에 이터레이터와 제너레이터를 지원합니다.

### 버그 수정

- [#310](https://github.com/pytest-dev/pytest/issues/310): doctest에서 `pytest.xfail()`과 `pytest.importorskip()`을 호출하는 지원을 추가했습니다.
- [#3823](https://github.com/pytest-dev/pytest/issues/3823): `--trace`가 이제 unittest에서 동작합니다.
- [#4445](https://github.com/pytest-dev/pytest/issues/4445): pytest가 생성하는 일부 경고 보고가 사용자 코드에서 경고가 발생한 올바른 위치를 가리키도록 수정했습니다.
- [#5301](https://github.com/pytest-dev/pytest/issues/5301): 실패가 알려진 파일에서 새 테스트를 수집하도록 `--last-failed`를 수정했습니다.
- [#5928](https://github.com/pytest-dev/pytest/issues/5928): `PytestUnknownMarkWarning`을 `pytest`의 수준이 아니라 사용자 코드의 수준에서 보고합니다.
- [#5991](https://github.com/pytest-dev/pytest/issues/5991): `--pdb`와 unittest의 상호 작용을 수정했습니다. unittest의 `TestCase.debug()`를 사용하지 않습니다.
- [#6334](https://github.com/pytest-dev/pytest/issues/6334): `-r` 명령줄 옵션에서 `f/F`와 `s/S` 보고 문자를 동시에 사용할 때(예: `-rFf`) 요약 항목이 두 번 나타나던 문제를 수정했습니다.

  대문자 변형은 문서화된 적이 없으며, 소문자가 권장되는 형식입니다.
- [#6409](https://github.com/pytest-dev/pytest/issues/6409): 색상이 있는 터미널 진행 표시기에서 이전에 통과한 테스트가 없는 마지막이 아닌 항목에 대해 (노란색 대신) 녹색으로 대체합니다.
- [#6454](https://github.com/pytest-dev/pytest/issues/6454): `-ra`와 `-rA`에서도 `--disable-warnings`가 적용됩니다.
- [#6497](https://github.com/pytest-dev/pytest/issues/6497): 픽스처에서 요청 키와 캐시된 키를 비교할 때의 버그를 수정했습니다.

  `if key == cached_key:` 구문은 `==`가 명시적으로 허용되지 않거나, 예를 들어 `a == b`의 결과를 일반적으로 [`bool`](../python/builtins/functions.md#bool "(python에서)")로 변환할 수 없는 NumPy 배열의 경우에 실패할 수 있습니다. 구현된 수정은 `==`를 `is`로 교체합니다.
- [#6557](https://github.com/pytest-dev/pytest/issues/6557): 캡처 출력 스트림의 `.write()` 메서드가 원래 스트림과 같은 반환값을 반환하도록 했습니다.
- [#6566](https://github.com/pytest-dev/pytest/issues/6566): `EncodedFile.writelines`가 기반 버퍼의 `writelines` 메서드를 호출하도록 수정했습니다.
- [#6575](https://github.com/pytest-dev/pytest/issues/6575): `faulthandler`가 초기화된 상태로 시작하고(예를 들어 환경 변수 `PYTHONFAULTHANDLER=1`이 설정된 경우) 설정 파일에 `faulthandler_timeout`이 정의되어 있을 때 발생하던 내부 크래시를 수정했습니다.
- [#6597](https://github.com/pytest-dev/pytest/issues/6597): 매개변수화된 빈 문자열 변수를 포함하는 노드 ID를 수정했습니다.
- [#6646](https://github.com/pytest-dev/pytest/issues/6646): 단언문 재작성 훅이 현재 항목에 대해 (재)저장되어, 예를 들어 pytester의 `testdir.runpytest` 등 이후에도 훅이 계속 사용되던 문제가 수정되었습니다.
- [#6660](https://github.com/pytest-dev/pytest/issues/6660): [`pytest_sessionfinish`](reference/reference.md#std-hook-pytest_sessionfinish) 훅에서 발생한 [`pytest.exit()`](reference/reference.md#pytest.exit "pytest.exit")이 처리됩니다. 여기에는 디버거에서 종료하는 경우도 포함됩니다.
- [#6752](https://github.com/pytest-dev/pytest/issues/6752): [`pytest.raises()`](reference/reference.md#pytest.raises "pytest.raises")를 (컨텍스트 관리자가 아니라) 함수로 사용할 때, `match` 키워드 인수가 이제 테스트 대상 함수로 전달됩니다. 이전에는 삼켜져 무시되었습니다(pytest 5.1.0의 회귀).
- [#6801](https://github.com/pytest-dev/pytest/issues/6801): doctest에서 예상치 못한 예외의 트레이스백 사이에 빈 줄을 표시하지 않습니다.
- [#6802](https://github.com/pytest-dev/pytest/issues/6802): [`testdir 픽스처`](reference/reference.md#std-fixture-testdir)가 이제 doctest 안에서 동작합니다.

### 문서 개선

- [#6696](https://github.com/pytest-dev/pytest/issues/6696): 픽스처 장의 시작 부분에 픽스처 목록을 추가했습니다.
- [#6742](https://github.com/pytest-dev/pytest/issues/6742): 픽스처에 대한 첫 문장을 한 문단으로 확장했습니다.

### 사소한/내부 변경 사항

- [#6404](https://github.com/pytest-dev/pytest/issues/6404): Python 3.9에서 사용 중단된 `parser` 모듈의 사용을 제거했습니다.

## pytest 5.3.5 (2020-01-29)

### 버그 수정

- [#6517](https://github.com/pytest-dev/pytest/issues/6517): 잘못된 단언문으로 인해 INTERNALERROR가 발생하던 pytest 5.3.4의 회귀를 수정했습니다.

## pytest 5.3.4 (2020-01-20)

### 버그 수정

- [#6496](https://github.com/pytest-dev/pytest/issues/6496): [#6436](https://github.com/pytest-dev/pytest/issues/6436)을 되돌렸습니다. 안타깝게도 이 변경이 많은 스위트에서 여러 회귀를 일으켰기 때문에, 팀은 해결책을 계속 찾는 동안 이 변경을 되돌리고 새 릴리스를 내기로 결정했습니다.

## pytest 5.3.3 (2020-01-16)

### 버그 수정

- [#2780](https://github.com/pytest-dev/pytest/issues/2780): `-rP`를 사용하면 정리 단계에서 캡처된 출력이 표시됩니다.
- [#5971](https://github.com/pytest-dev/pytest/issues/5971): `multiprocessing` 모듈이 생성한 하위 프로세스에서 발생한 예외를 다룰 때의 `pytest-xdist` 크래시를 수정했습니다.
- [#6436](https://github.com/pytest-dev/pytest/issues/6436): [`FixtureDef`](reference/reference.md#pytest.FixtureDef "pytest.FixtureDef") 객체가 이제 픽스처 스택에서 자신보다 먼저 실행되는 autouse 및 매개변수화된 픽스처에 종료자(finalizer)를 올바르게 등록하여, 올바른 시점에 올바른 순서로 정리됩니다.
- [#6532](https://github.com/pytest-dev/pytest/issues/6532): `testdir` 결과에서 여러 오류를 포함하는 결과의 파싱을 수정했습니다(5.3.0의 회귀).

### 사소한/내부 변경 사항

- [#6350](https://github.com/pytest-dev/pytest/issues/6350): 테스트 매개변수 ID의 자동 이름 변경을 최적화했습니다.

## pytest 5.3.2 (2019-12-13)

### 개선

- [#4639](https://github.com/pytest-dev/pytest/issues/4639): “A warning is now issued when assertions are made for `None`”을 되돌렸습니다.

  이 경고는 처음 기대했던 것보다 유용하지 않았고 거짓 양성 사례도 꽤 많았습니다.

### 버그 수정

- [#5430](https://github.com/pytest-dev/pytest/issues/5430): junitxml: 호출 단계에서 테스트가 실패한 경우 이제 실패한 테스트의 로그가 junit 보고서로 전달됩니다.
- [#6290](https://github.com/pytest-dev/pytest/issues/6290): `--cache-clear`를 사용해도 `.pytest_cache` 디렉터리의 지원 파일이 유지되며, 이제 캐시된 값만 지웁니다.
- [#6301](https://github.com/pytest-dev/pytest/issues/6301): egg 기반 배포판과 `editable` 설치(`pip install --editable`)에 대한 단언문 재작성을 수정했습니다.

## pytest 5.3.1 (2019-11-25)

### 개선

- [#6231](https://github.com/pytest-dev/pytest/issues/6231): [pytest.mark.parametrize](reference/reference.md#pytest-mark-parametrize-ref)의 오타에 대한 검사를 개선했습니다.
- [#6257](https://github.com/pytest-dev/pytest/issues/6257): 예를 들어 사후(post mortem) pdb에서 종료할 때처럼 [`pytest_internalerror`](reference/reference.md#std-hook-pytest_internalerror)를 통해 [`pytest.exit()`](reference/reference.md#pytest.exit "pytest.exit")이 사용되는 경우를 처리합니다.

### 버그 수정

- [#5914](https://github.com/pytest-dev/pytest/issues/5914): pytester: 긍정 매칭 뒤에 사용할 때의 [`no_fnmatch_line()`](reference/reference.md#pytest.LineMatcher.no_fnmatch_line "pytest.LineMatcher.no_fnmatch_line")을 수정했습니다.
- [#6082](https://github.com/pytest-dev/pytest/issues/6082): [python/cpython#61648](https://github.com/python/cpython/issues/61648)에 대한 우회 방법으로 [`property`](../python/builtins/functions.md#property "(python에서)") 독스트링 안에 있는 doctest 샘플의 줄 감지를 수정했습니다.
- [#6254](https://github.com/pytest-dev/pytest/issues/6254): pytest-parallel과의 호환성을 수정했습니다(pytest 5.3.0의 회귀).
- [#6255](https://github.com/pytest-dev/pytest/issues/6255): [`sys.last_traceback`](../python/library/sys.md#sys.last_traceback "(python에서)"), [`sys.last_type`](../python/library/sys.md#sys.last_type "(python에서)"), [`sys.last_value`](../python/library/sys.md#sys.last_value "(python에서)") 어트리뷰트를 `None`으로 설정하는 대신 삭제하여 지웁니다. 이는 Python 표준 라이브러리의 동작과 더 잘 일치합니다.

## pytest 5.3.0 (2019-11-19)

### 사용 중단

- [#6179](https://github.com/pytest-dev/pytest/issues/6179): [`junit_family`](reference/reference.md#confval-junit_family) 옵션의 기본값이 pytest 6.0에서 `"xunit2"`로 변경될 예정입니다. 이 유형의 파일을 다루는 최신 도구가 기본적으로 지원하는 버전이기 때문입니다.

  전환을 원활하게 하기 위해, 명령줄에 `--junitxml` 옵션이 주어졌지만 `pytest.ini`에 [`junit_family`](reference/reference.md#confval-junit_family)가 명시적으로 설정되지 않은 경우 pytest가 경고를 발생시킵니다.

  자세한 내용은 [문서를 참고하세요](deprecations.md#junit-family-changed-default-value).

### 기능

- [#4488](https://github.com/pytest-dev/pytest/issues/4488): pytest 팀은 테스트 세션이 실행되는 동안 *보고 로그*를 파일에 기록하는 새로운 `--report-log=FILE` 옵션을 제공하는 [pytest-reportlog](https://github.com/pytest-dev/pytest-reportlog) 플러그인을 만들었습니다.

  보고 로그의 각 줄에는 수집 또는 테스트 결과 보고와 같은 테스트 이벤트에 해당하는 독립적인 JSON 객체가 들어 있습니다. 각 줄을 쓴 후 파일이 플러시되도록 보장되므로, 시스템은 이벤트를 실시간으로 읽고 처리할 수 있습니다.

  이 플러그인은 사용 중단되어 향후 릴리스에서 제거될 `--resultlog` 옵션을 대체하기 위한 것입니다. `--resultlog`를 사용하고 있다면 `pytest-reportlog`를 사용해 보고 피드백을 제공해 주세요.
- [#4730](https://github.com/pytest-dev/pytest/issues/4730): [`sys.pycache_prefix`](../python/library/sys.md#sys.pycache_prefix "(python에서)")(Python 3.8+)가 설정되어 있으면, pytest는 이를 사용하여 단언문 재작성 메커니즘이 변경한 테스트 파일을 캐시합니다.

  이로써 권한이 없는 파일 시스템에서도 캐시된 `.pyc` 파일의 이점을 더 쉽게 누릴 수 있습니다.
- [#5515](https://github.com/pytest-dev/pytest/issues/5515): 여러 줄 로그 메시지의 선택적 자동 들여쓰기를 허용합니다.

  명령줄 옵션 `--log-auto-indent`와 설정 옵션 [`log_auto_indent`](reference/reference.md#confval-log_auto_indent)를 추가하고, [`logging.log()`](../python/library/logging.md#logging.log "(python에서)") 호출 시 항목별로 들여쓰기 동작을 설정하는 지원을 추가합니다.

  자동 들여쓰기의 기본값을 `"on"`에서 `"off"`로 변경합니다. 이는 v4.6.0 이전에 존재하던 예전 동작을 복원합니다. 테스트를 깨뜨릴 수 있는 새 기능은 암묵적이 아니라 명시적으로 활성화하는 것이 더 낫기 때문에 이전 동작으로 되돌렸습니다.
- [#5914](https://github.com/pytest-dev/pytest/issues/5914): [`testdir`](reference/reference.md#std-fixture-testdir)에 두 개의 새로운 함수 [`no_fnmatch_line()`](reference/reference.md#pytest.LineMatcher.no_fnmatch_line "pytest.LineMatcher.no_fnmatch_line")과 [`no_re_match_line()`](reference/reference.md#pytest.LineMatcher.no_re_match_line "pytest.LineMatcher.no_re_match_line")이 추가되었습니다.

  이 함수는 캡처된 텍스트가 주어진 패턴과 *매칭되지 않음*을 보장하는 데 사용됩니다.

  이전의 관용적 방법은 [`re.match()`](../python/library/re.md#re.match "(python에서)")를 사용하는 것이었습니다:

  ```python
  result = testdir.runpytest()
  assert re.match(pat, result.stdout.str()) is None
  ```

  또는 `in` 연산자를 사용했습니다:

  ```python
  result = testdir.runpytest()
  assert text in result.stdout.str()
  ```

  그러나 새로운 함수는 실패 시 가장 좋은 출력을 생성합니다.
- [#6057](https://github.com/pytest-dev/pytest/issues/6057): `pytest.approx`를 출력할 때 복소수 값에 허용 오차를 추가했습니다.

  예를 들어 `repr(pytest.approx(3+4j))`는 `(3+4j) ± 5e-06 ∠ ±180°`를 반환합니다. 이는 기대값을 중심으로 반지름이 5e-06인 원을 나타내는 극좌표 표기법입니다. `approx` 비교가 `True`를 반환하려면 실제 값이 이 원 안에 있어야 합니다.
- [#6061](https://github.com/pytest-dev/pytest/issues/6061): 명령줄 옵션을 설정할 때 훅을 호출할 수 있도록 `pytest_addoption`에 인수로 pluginmanager를 추가했습니다. 이는 한 플러그인이 다른 플러그인에 기본값이나 추가할 명령줄 옵션 집합과 같은 정보를 전달하게 하는 데 유용합니다.

### 개선

- [#5061](https://github.com/pytest-dev/pytest/issues/5061): 터미널 요약 통계에 여러 색상을 사용합니다.
- [#5630](https://github.com/pytest-dev/pytest/issues/5630): `doctest` 항목에서 디버거 종료가 이제 올바르게 처리됩니다.
- [#5924](https://github.com/pytest-dev/pytest/issues/5924): 시퀀스에 대한 상세 diff 출력을 개선했습니다.

  이전:

  ```python
  E   AssertionError: assert ['version', '...version_info'] == ['version', '...version', ...]
  E     Right contains 3 more items, first extra item: ' '
  E     Full diff:
  E     - ['version', 'version_info', 'sys.version', 'sys.version_info']
  E     + ['version',
  E     +  'version_info',
  E     +  'sys.version',
  E     +  'sys.version_info',
  E     +  ' ',
  E     +  'sys.version',
  E     +  'sys.version_info']
  ```

  이후:

  ```python
  E   AssertionError: assert ['version', '...version_info'] == ['version', '...version', ...]
  E     Right contains 3 more items, first extra item: ' '
  E     Full diff:
  E       [
  E        'version',
  E        'version_info',
  E        'sys.version',
  E        'sys.version_info',
  E     +  ' ',
  E     +  'sys.version',
  E     +  'sys.version_info',
  E       ]
  ```
- [#5934](https://github.com/pytest-dev/pytest/issues/5934): `ExceptionInfo` 객체의 `repr`이 근본적인 예외의 `__repr__` 메서드를 존중하도록 개선되었습니다.
- [#5936](https://github.com/pytest-dev/pytest/issues/5936): `-vv`를 사용하면 잘리지 않은 단언 메시지를 표시합니다.
- [#5990](https://github.com/pytest-dev/pytest/issues/5990): 테스트 요약의 단수/복수 불일치를 수정했습니다(예: “1 errors” 대신 “1 error”를 표시).
- [#6008](https://github.com/pytest-dev/pytest/issues/6008): `Config.InvocationParams.args`는 이제 항상 `tuple`입니다. 이는 불변이어야 함을 더 잘 전달하고 우발적인 수정을 방지하기 위한 것입니다.
- [#6023](https://github.com/pytest-dev/pytest/issues/6023): `pytest.main`은 이제 `pytest.ExitCode` 인스턴스를 반환합니다. 단, 사용자 정의 종료 코드를 사용하는 경우는 예외입니다(이때는 여전히 `int`를 반환합니다).
- [#6026](https://github.com/pytest-dev/pytest/issues/6026): pytester의 `LineMatcher` 출력에서 접두사를 정렬합니다.
- [#6059](https://github.com/pytest-dev/pytest/issues/6059): 터미널의 짧은 테스트 요약에서 수집 오류가 (이전처럼 실패가 아니라) 오류로 보고됩니다.
- [#6069](https://github.com/pytest-dev/pytest/issues/6069): `pytester.spawn`이 더 이상 FreeBSD에서 테스트를 무조건 skip/xfail하지 않습니다.
- [#6097](https://github.com/pytest-dev/pytest/issues/6097): 테스트 요약의 “[…%]” 표시기가 이제 최종 (새로운) 다색 줄의 기본 색상에 따라 색이 지정됩니다.
- [#6116](https://github.com/pytest-dev/pytest/issues/6116): `--collect-only`의 동의어로 `--co`를 추가했습니다.
- [#6148](https://github.com/pytest-dev/pytest/issues/6148): `atomicwrites`가 이제 Windows에서만 사용되어, Unix에서 단언문 재작성과 관련된 성능 회귀가 수정되었습니다.
- [#6152](https://github.com/pytest-dev/pytest/issues/6152): 이제 매개변수화는 `__name__` 어트리뷰트가 있는 모든 객체에 대해 이를 ID로 사용합니다. 이전에는 함수와 클래스에 대해서만 `__name__`을 사용했습니다.
- [#6176](https://github.com/pytest-dev/pytest/issues/6176): pytester의 `Hookrecorder.assertoutcome`에서 실패 보고를 개선했습니다.
- [#6181](https://github.com/pytest-dev/pytest/issues/6181): 예를 들어 `--maxfail` / `-x`로 세션이 중단된 이유가 이제 테스트 요약에 보고됩니다.
- [#6206](https://github.com/pytest-dev/pytest/issues/6206): `cache.set`의 견고성과 성능을 개선했습니다.

### 버그 수정

- [#2049](https://github.com/pytest-dev/pytest/issues/2049): `--setup-plan`이 픽스처 수명에 대해 부정확한 정보를 표시하던 문제를 수정했습니다.
- [#2548](https://github.com/pytest-dev/pytest/issues/2548): 터미널 요약에서 건너뛴 테스트의 줄 오프셋 불일치를 수정했습니다.
- [#6039](https://github.com/pytest-dev/pytest/issues/6039): doctest 플러그인의 설정을 해제할 때 `PytestDoctestRunner`가 이제 올바르게 무효화됩니다.

  이는 `pytester`의 `runpytest_inprocess`와 함께 사용할 때 중요합니다.
- [#6047](https://github.com/pytest-dev/pytest/issues/6047): 이제 `saferepr`에서 BaseException이 처리되며, 여기에는 `pytest.fail.Exception` 등이 포함됩니다.
- [#6074](https://github.com/pytest-dev/pytest/issues/6074): pytester: 임시 디렉터리를 정리할 때 `rm_rf` 경고의 인수 순서를 수정했으며, `os.open`의 오류에 대해서는 경고를 발생시키지 않습니다.
- [#6189](https://github.com/pytest-dev/pytest/issues/6189): `getmodpath` 메서드의 결과를 수정했습니다.

### 사소한/내부 변경 사항

- [#4901](https://github.com/pytest-dev/pytest/issues/4901): `pytester`의 `RunResult`는 이제 `ret` 어트리뷰트가 유효한 `pytest.ExitCode` 값일 때 그 기호 이름을 표시합니다.

## pytest 5.2.4 (2019-11-15)

### 버그 수정

- [#6194](https://github.com/pytest-dev/pytest/issues/6194): 테스트가 아닌 `__init__.py` 파일이 잘못 탐색되던 문제를 수정했습니다.
- [#6197](https://github.com/pytest-dev/pytest/issues/6197): “`@pytest.mark.skip`으로 표시된 패키지의 첫 번째 테스트(`__init__.py`)를 이제 올바르게 건너뜁니다.”를 되돌렸습니다.

## pytest 5.2.3 (2019-11-14)

### 버그 수정

- [#5830](https://github.com/pytest-dev/pytest/issues/5830): `@pytest.mark.skip`으로 표시된 패키지의 첫 번째 테스트(`__init__.py`)를 이제 올바르게 건너뜁니다.
- [#6099](https://github.com/pytest-dev/pytest/issues/6099): 매개변수화된 함수와 함께 사용할 때의 `--trace`를 수정했습니다.
- [#6183](https://github.com/pytest-dev/pytest/issues/6183): `@pytest.mark.parametrize`에서 `request`를 매개변수 이름으로 사용하면 이제 더 사용자 친화적인 오류가 발생합니다.

## pytest 5.2.2 (2019-10-24)

### 버그 수정

- [#5206](https://github.com/pytest-dev/pytest/issues/5206): 테스트를 부분적으로 선택할 때 `--nf`가 알려진 노드 ID를 잊지 않도록 수정했습니다.
- [#5906](https://github.com/pytest-dev/pytest/issues/5906): `--setup-show` 중 `KeyboardInterrupt`로 인한 크래시를 수정했습니다.
- [#5946](https://github.com/pytest-dev/pytest/issues/5946): numpy 배열(및 다른 시퀀스 유사 타입일 수도 있음)로 픽스처를 매개변수화할 때의 문제를 수정했습니다.
- [#6044](https://github.com/pytest-dev/pytest/issues/6044): 오래된 임시 디렉터리를 제거하려 할 때, 예를 들어 여러 프로세스가 같은 디렉터리를 제거하려 할 때(예컨대 `pytest-xdist`에서 흔함) 발생하는 `FileNotFoundError` 예외를 올바르게 무시합니다.

## pytest 5.2.1 (2019-10-06)

### 버그 수정

- [#5902](https://github.com/pytest-dev/pytest/issues/5902): `attrs>=19.2`에서 사용 중단된 `cmp` 어트리뷰트에 대한 경고를 수정했습니다.

## pytest 5.2.0 (2019-09-28)

### 사용 중단

- [#1682](https://github.com/pytest-dev/pytest/issues/1682): pytest.fixture()에 인수를 위치 인수로 전달하는 것이 사용 중단되었습니다. 대신 키워드 인수로 전달하세요.

### 기능

- [#1682](https://github.com/pytest-dev/pytest/issues/1682): `@pytest.fixture`의 `scope` 매개변수는 이제 픽스처 이름과 `config` 객체를 키워드 전용 매개변수로 받는 콜러블일 수 있습니다. 자세한 내용은 [문서](how-to/fixtures.md#dynamic-scope)를 참고하세요.
- [#5764](https://github.com/pytest-dev/pytest/issues/5764): `--pastebin` 옵션의 새로운 동작: pastebin 서버 연결 실패가 보고되며, pytest 실행은 실패하지 않습니다

### 버그 수정

- [#5806](https://github.com/pytest-dev/pytest/issues/5806): `--pastebin`으로 bpaste.net에 업로드할 때 사용되는 “lexer”를 “text”로 수정했습니다.
- [#5884](https://github.com/pytest-dev/pytest/issues/5884): 사용자 정의 pytest 항목에 대한 `--setup-only`와 `--setup-show`를 수정했습니다.

### 사소한/내부 변경 사항

- [#5056](https://github.com/pytest-dev/pytest/issues/5056): HelpFormatter가 더 나은 너비 감지를 위해 `py.io.get_terminal_width`를 사용합니다.

## pytest 5.1.3 (2019-09-18)

### 버그 수정

- [#5807](https://github.com/pytest-dev/pytest/issues/5807): Windows에서 pypy3.6(nightly)을 수정했습니다.
- [#5811](https://github.com/pytest-dev/pytest/issues/5811): `pytest.raises`와 함께 `--fulltrace`를 올바르게 처리합니다.
- [#5819](https://github.com/pytest-dev/pytest/issues/5819): Windows: 정규화된 이름에 대문자가 포함된 conftest와 관련된 회귀를 수정했습니다(#5792에서 도입됨).

## pytest 5.1.2 (2019-08-30)

### 버그 수정

- [#2270](https://github.com/pytest-dev/pytest/issues/2270): 플러그인 클래스에 정의된 함수 스코프 픽스처의 `self` 참조를 수정했습니다. 이전에는 `self`가 *플러그인* 클래스가 아니라 *테스트* 클래스를 참조했습니다.
- [#570](https://github.com/pytest-dev/pytest/issues/570): 매개변수화 중에 간접 픽스처를 사용할 때 픽스처 스코프가 지켜지지 않던 오래된 문제를 수정했습니다.
- [#5782](https://github.com/pytest-dev/pytest/issues/5782): `--pastebin`의 오류 응답을 출력할 때 발생하던 디코딩 오류를 수정했습니다.
- [#5786](https://github.com/pytest-dev/pytest/issues/5786): 테스트 및 수집 보고의 연쇄 예외가 이제 올바르게 직렬화되어, `pytest-xdist` 같은 플러그인이 이를 제대로 표시할 수 있습니다.
- [#5792](https://github.com/pytest-dev/pytest/issues/5792): Windows: 파일 시스템에 저장된 것과 대소문자가 다른 작업 디렉터리(예: `C:\test` 대신 `c:\test`)에서 `conftest.py`를 로드할 때 특정 상황에서 발생하던 오류를 수정했습니다.

## pytest 5.1.1 (2019-08-20)

### 버그 수정

- [#5751](https://github.com/pytest-dev/pytest/issues/5751): Python 3.5.0 및 3.5.1에서 pytest를 임포트할 때 발생하던 `TypeError`를 수정했습니다.

## pytest 5.1.0 (2019-08-15)

### 제거

- [#5180](https://github.com/pytest-dev/pytest/issues/5180): 정책에 따라 4.X 시리즈에서 사용 중단된 다음 기능이 이제 제거되었습니다:

  - `Request.getfuncargvalue`: 대신 `Request.getfixturevalue`를 사용하세요.
  - `pytest.raises`와 `pytest.warns`는 더 이상 두 번째 인수로 문자열을 지원하지 않습니다.
  - `pytest.raises`의 `message` 매개변수.
  - `pytest.raises`, `pytest.warns`, `ParameterSet.param`은 이제 네이티브 키워드 전용 구문을 사용합니다. 이로 인해 예외 메시지가 이전 버전과 달라질 수 있지만, 알 수 없는 키워드 인수에 대해서는 이전과 같이 `TypeError`를 발생시킵니다.
  - `pytest.config` 전역 변수.
  - `tmpdir_factory.ensuretemp` 메서드.
  - `pytest_logwarning` 훅.
  - `RemovedInPytest4Warning` 경고 타입.
  - `request`는 이제 픽스처의 예약된 이름입니다.

  자세한 내용은 문서의 [사용 중단과 제거](deprecations.md)를 참고하세요.
- [#5565](https://github.com/pytest-dev/pytest/issues/5565): 사용되지 않는 [unittest2](https://pypi.org/project/unittest2) 지원 코드를 제거했습니다.

  `unittest2` 백포트 모듈은 Python 3.3+부터 더 이상 필요하지 않으며, 이를 지원하는 pytest의 소량의 코드도 사용되지 않는 것으로 보입니다. 제거한 후에도 모든 테스트가 변경 없이 통과합니다.

  기능이나 서드파티 라이브러리 지원을 제거하기 전에 사용 중단 기간을 두는 것이 정책이지만, 이 코드는 (pytest가 실행하는 테스트 스위트가 `unittest2`를 사용하더라도) 전혀 사용되지 않는 것으로 보이므로 이 릴리스에서 제거하기로 결정했습니다.

  이로 인해 회귀를 겪는다면 [이슈를 등록해 주세요](https://github.com/pytest-dev/pytest/issues/new).
- [#5615](https://github.com/pytest-dev/pytest/issues/5615): `pytest.fail`, `pytest.xfail`, `pytest.skip`은 더 이상 message 인수에 bytes를 지원하지 않습니다.

  이는 `u"message"` 대신 `"message"`를 사용하기 쉬웠던 Python 2를 위해 지원되었습니다.

  Python 3 코드가 이러한 함수에 `bytes`를 전달할 가능성은 낮습니다. 그렇게 하고 있다면 미리 `str`로 디코딩하세요.

### 기능

- [#5564](https://github.com/pytest-dev/pytest/issues/5564): `pytest.main()`에 전달된 인수를 변경 없이 담고 있는 새로운 `Config.invocation_args` 어트리뷰트입니다.
- [#5576](https://github.com/pytest-dev/pytest/issues/5576): 부동소수점 수의 무의미한 차이를 무시하는 doctest용 새로운 [NUMBER](how-to/doctest.md#using-doctest-options) 옵션입니다. Sébastien Boisgérault의 doctest용 [numtest](https://github.com/boisgera/numtest) 확장에서 영감을 받았습니다.

### 개선

- [#5471](https://github.com/pytest-dev/pytest/issues/5471): JUnit XML은 이제 testsuite 태그에 타임스탬프와 호스트 이름을 포함합니다.
- [#5707](https://github.com/pytest-dev/pytest/issues/5707): 테스트 스위트 실행에 걸린 시간이 60초를 넘으면 이제 사람이 읽기 쉬운 표현이 포함됩니다. 예:

  ```python
  ===== 2 failed in 102.70s (0:01:42) =====
  ```

### 버그 수정

- [#4344](https://github.com/pytest-dev/pytest/issues/4344): “__init__.py”만 있는 패키지를 수집하려 할 때 발생하던 RuntimeError/StopIteration을 수정했습니다.
- [#5115](https://github.com/pytest-dev/pytest/issues/5115): `pytest_configure` 중에 발생한 경고는 오류로 취급하도록 설정되어 있더라도 명시적으로 오류로 취급하지 않습니다. 그렇지 않으면 pytest가 완전히 깨지기 때문입니다.
- [#5477](https://github.com/pytest-dev/pytest/issues/5477): `--junitxml`이 생성하는 XML 파일이 이제 `<testsuites>` 루트 요소를 올바르게 포함합니다.
- [#5524](https://github.com/pytest-dev/pytest/issues/5524): `tmp_path`와 `tmpdir`이 읽기 전용으로 표시된 파일이 들어 있는 디렉터리를 제거하지 않아, `--basetemp` 옵션으로 두 번째 실행할 때 pytest가 크래시할 수 있던 문제를 수정했습니다.
- [#5537](https://github.com/pytest-dev/pytest/issues/5537): Python 3.8+에서 `importlib_metadata` 백포트를 표준 라이브러리의 `importlib.metadata`로 교체했습니다.
- [#5578](https://github.com/pytest-dev/pytest/issues/5578): 예외를 발생시키는 일부 함수(`pytest.xfail`, `pytest.skip` 등)의 타입 검사를 개선하여, 사용자가 마크를 사용하려던 경우(예를 들어 `@pytest.mark.xfail` 대신 `@pytest.xfail`) 더 나은 오류 메시지를 제공합니다.
- [#5606](https://github.com/pytest-dev/pytest/issues/5606): `numpy` 배열처럼 다른 객체와 비교하여 참/거짓 값을 얻을 수 없는 객체로 테스트 함수가 패치되었을 때 발생하던 내부 오류를 수정했습니다.
- [#5634](https://github.com/pytest-dev/pytest/issues/5634): `pytest.exit`이 이제 `unittest` 케이스에서 올바르게 처리됩니다. 이로써 `unittest` 케이스가 pytest의 pdb에서 실행한 `quit`을 올바르게 처리합니다.
- [#5650](https://github.com/pytest-dev/pytest/issues/5650): ini 설정 파일 파싱에 실패할 때의 출력을 개선했습니다.
- [#5701](https://github.com/pytest-dev/pytest/issues/5701): `functools.partial`로 정의된 `staticmethod` 객체의 수집을 수정했습니다.
- [#5734](https://github.com/pytest-dev/pytest/issues/5734): 비동기 제너레이터 테스트 함수를 건너뛰고, 경고 메시지가 `async def` 함수를 언급하도록 업데이트했습니다.

### 문서 개선

- [#5669](https://github.com/pytest-dev/pytest/issues/5669): `Testdir.copy_example`에 독스트링을 추가했습니다.

### 사소한/내부 변경 사항

- [#5095](https://github.com/pytest-dev/pytest/issues/5095): 향후 회귀를 방지하기 위해 이제 pytest 자체 테스트 스위트에서 `xunit2` 계열의 XML 파일을 스키마에 대해 검증합니다.
- [#5516](https://github.com/pytest-dev/pytest/issues/5516): 노드 분할 함수를 캐시하여, 매우 큰 테스트 스위트에서 수집 성능을 개선할 수 있습니다.
- [#5603](https://github.com/pytest-dev/pytest/issues/5603): 내부 `SafeRepr` 클래스를 단순화하고 일부 죽은 코드를 제거했습니다.
- [#5664](https://github.com/pytest-dev/pytest/issues/5664): `PYTHONDONTWRITEBYTECODE=1`로 pytest 자체 테스트 스위트를 호출할 때 `test_xfail_handling` 테스트가 더 이상 실패하지 않습니다.
- [#5684](https://github.com/pytest-dev/pytest/issues/5684): 코드베이스에서 `OSError.errno`를 수동으로 처리하던 것을 새로운 `OSError` 서브클래스(`PermissionError`, `FileNotFoundError` 등)로 교체했습니다.

## pytest 5.0.1 (2019-07-04)

### 버그 수정

- [#5479](https://github.com/pytest-dev/pytest/issues/5479): `raises`의 match 실패 메시지에서 따옴표 처리를 개선했습니다.
- [#5523](https://github.com/pytest-dev/pytest/issues/5523): Python 3.8+에서 명령줄에 여러 짧은 옵션을 함께 사용하는 것(예: `-vs`)을 수정했습니다.
- [#5547](https://github.com/pytest-dev/pytest/issues/5547): `--step-wise`가 이제 `xfail(strict=True)` 마커를 올바르게 처리합니다.

### 문서 개선

- [#5517](https://github.com/pytest-dev/pytest/issues/5517): “플러그인 작성” 장의 “새 훅 선언” 섹션을 개선했습니다

## pytest 5.0.0 (2019-06-28)

### 중요

이 릴리스는 Python3.5+ 전용 릴리스입니다.

자세한 내용은 [Python 2.7 및 3.4 지원 계획](https://docs.pytest.org/en/7.0.x/py27-py34-deprecation.html)을 참고하세요.

### 제거

- [#1149](https://github.com/pytest-dev/pytest/issues/1149): Pytest는 더 이상 명령줄 인수의 접두사를 받지 않습니다. 예를 들어 `--doctest-modules` 대신 `pytest --doctest-mod`를 입력하는 경우입니다. 이전에는 `ArgumentParser`가 모호하지 않다고 판단하면 허용되었지만, 플러그인 옵션의 파싱이 지연되기 때문에 이 판단이 틀릴 수 있었습니다. 예를 들어 이슈 [#1149](https://github.com/pytest-dev/pytest/issues/1149), [#3413](https://github.com/pytest-dev/pytest/issues/3413), [#4009](https://github.com/pytest-dev/pytest/issues/4009)를 참고하세요.
- [#5402](https://github.com/pytest-dev/pytest/issues/5402): **PytestDeprecationWarning이 이제 기본적으로 오류입니다.**

  가능한 한 혼란을 줄이면서 사용 중단된 기능을 제거하려는 계획에 따라, `PytestDeprecationWarning` 타입의 모든 경고는 이제 경고 메시지 대신 오류를 발생시킵니다.

  **영향을 받는 기능은 pytest 5.1에서 실제로 제거될 예정이므로**, 기존 코드를 업데이트하는 방법은 문서의 [사용 중단과 제거](deprecations.md) 섹션을 참고하세요.

  pytest `5.0.X` 시리즈에서는 임시방편으로 `pytest.ini` 파일에 다음을 추가하여 오류를 다시 경고로 바꿀 수 있습니다:

  ```ini
  [pytest]
  filterwarnings =
      ignore::pytest.PytestDeprecationWarning
  ```

  그러나 이는 pytest `5.1`이 릴리스되면 더 이상 동작하지 않습니다.

  특정 기능의 제거에 대해 **우려되는 점이 있다면** [#5402](https://github.com/pytest-dev/pytest/issues/5402)에 댓글을 남겨 주세요.
- [#5412](https://github.com/pytest-dev/pytest/issues/5412): (`pytest.raises`가 반환하는) `ExceptionInfo` 객체의 `str` 표현이 이제 `repr`과 같습니다. 이로써 사용자가 `print(e)`를 사용하여 객체를 살펴볼 때의 혼란을 피할 수 있습니다.

  이는 다음과 같은 코드를:

  ```python
  with pytest.raises(SomeException) as e:
      ...
  assert "some message" in str(e)
  ```

  다음과 같이 변경해야 함을 의미합니다:

  ```python
  with pytest.raises(SomeException) as e:
      ...
  assert "some message" in str(e.value)
  ```

### 사용 중단

- [#4488](https://github.com/pytest-dev/pytest/issues/4488): `--result-log` 옵션과 모듈의 제거가 (잠정적으로) pytest 6.0으로 연기되었습니다. 팀이 아직 이를 대신할 좋은 대안을 구현하지 못했기 때문입니다.
- [#466](https://github.com/pytest-dev/pytest/issues/466): `funcargnames` 어트리뷰트는 pytest 2.3부터 `fixturenames`의 별칭이었으며, 이제 코드에서도 사용 중단되었습니다.

### 기능

- [#3457](https://github.com/pytest-dev/pytest/issues/3457): 단언문이 *통과*할 때 컨텍스트 정보와 함께 호출되는 새로운 [`pytest_assertion_pass`](reference/reference.md#std-hook-pytest_assertion_pass) 훅입니다.

  이 훅은 아직 **실험적**이므로 주의해서 사용하세요.
- [#5440](https://github.com/pytest-dev/pytest/issues/5440): C 모듈의 크래시를 진단하는 데 도움이 되도록 표준 라이브러리 모듈 [`faulthandler`](../python/library/faulthandler.md#module-faulthandler "(python에서)")가 이제 기본적으로 활성화됩니다.

  이 기능은 외부 [pytest-faulthandler](https://github.com/pytest-dev/pytest-faulthandler) 플러그인을 코어에 통합하여 제공되므로, 이 플러그인을 사용하고 있다면 요구 사항에서 제거해야 합니다.

  자세한 내용은 문서를 참고하세요: [오류 처리기(Fault Handler)](how-to/failures.md#faulthandler).
- [#5452](https://github.com/pytest-dev/pytest/issues/5452): 경고가 오류로 설정된 경우, pytest 경고가 이제 내부 `_pytest.warning_types.` 모듈 대신 `pytest.`에서 비롯된 것으로 표시됩니다.
- [#5125](https://github.com/pytest-dev/pytest/issues/5125): `Session.exitcode` 값이 이제 `IntEnum`인 `pytest.ExitCode`로 코드화됩니다. 이로써 종료 코드를 소비자 코드에서 사용할 수 있게 되며, 단순히 문서로만 존재하는 것보다 더 명시적입니다. 사용자 정의 종료 코드는 여전히 유효하지만 주의해서 사용해야 합니다.

  팀은 난해하거나 특수한 상황을 제외하면 이 변경이 일반적으로 테스트 스위트나 플러그인을 깨뜨리지 않을 것으로 예상합니다.

  이 변경으로 인해 `pytest-xdist`에 호환성 수정이 필요했으므로 **pytest-xdist** 사용자는 `1.29.0` 이상으로 업그레이드해야 합니다.

### 버그 수정

- [#1403](https://github.com/pytest-dev/pytest/issues/1403): `imp`에서 `importlib`로 전환했습니다.
- [#1671](https://github.com/pytest-dev/pytest/issues/1671): 오래된 캐시를 피하기 위해 단언문 재작성기가 캐시하는 `.pyc` 파일의 이름에 이제 pytest 버전이 포함됩니다.
- [#2761](https://github.com/pytest-dev/pytest/issues/2761): 대소문자를 구분하지 않는 파일 시스템에서 [**PEP 235**](https://peps.python.org/pep-0235/)를 준수합니다.
- [#5078](https://github.com/pytest-dev/pytest/issues/5078): `--pyargs`를 사용할 때 테스트 모듈이 더 이상 두 번 임포트되지 않습니다.
- [#5260](https://github.com/pytest-dev/pytest/issues/5260): 바이트 문자열의 비교를 개선했습니다.

  이전에는 bytes를 비교할 때 단언 메시지가 차이를 표시하면서 바이트의 숫자 값을 보여 주었습니다:

  ```python
      def test():
  >       assert b'spam' == b'eggs'
  E       AssertionError: assert b'spam' == b'eggs'
  E         At index 0 diff: 115 != 101
  E         Use -v to get the full diff
  ```

  이제는 대신 실제 ascii 표현을 표시하며, 이것이 더 유용한 경우가 많습니다:

  ```python
      def test():
  >       assert b'spam' == b'eggs'
  E       AssertionError: assert b'spam' == b'eggs'
  E         At index 0 diff: b's' != b'e'
  E         Use -v to get the full diff
  ```
- [#5335](https://github.com/pytest-dev/pytest/issues/5335): 로깅 형식의 수준이 ‘%(levelname).Xs’(잘린 고정 너비 정렬, X는 정수)를 사용하여 서식화될 때 수준 이름에 색상을 적용합니다.
- [#5354](https://github.com/pytest-dev/pytest/issues/5354): argvalues가 이터레이터일 때의 `pytest.mark.parametrize`를 수정했습니다.
- [#5370](https://github.com/pytest-dev/pytest/issues/5370): 중첩 컴프리헨션에서의 `NameError`를 수정하기 위해 `all()`의 전개를 되돌렸습니다.
- [#5371](https://github.com/pytest-dev/pytest/issues/5371): `if`가 있는 제너레이터의 잘못된 처리를 수정하기 위해 `all()`의 전개를 되돌렸습니다.
- [#5372](https://github.com/pytest-dev/pytest/issues/5372): 표현식에서 `all()`을 사용할 때의 잘못된 단언을 수정하기 위해 `all()`의 전개를 되돌렸습니다.
- [#5383](https://github.com/pytest-dev/pytest/issues/5383): `--log-cli-level`을 사용할 때 `-q`가 다시 수집된 항목(`--collect-only`)의 스타일에 영향을 줍니다.
- [#5389](https://github.com/pytest-dev/pytest/issues/5389): `files` 어트리뷰트가 `None`인 `importlib_metadata.PathDistribution`에 대한 [#5063](https://github.com/pytest-dev/pytest/pull/5063)의 회귀를 수정했습니다.
- [#5390](https://github.com/pytest-dev/pytest/issues/5390): `TestCase` 항목의 `obj` 어트리뷰트가 더 이상 메서드에 바인딩되지 않던 회귀를 수정했습니다.
- [#5404](https://github.com/pytest-dev/pytest/issues/5404): 더 쉬운 디버깅을 위해, 깨진 객체를 언래핑하려다 예외가 발생하면 경고를 발생시킵니다([#5080](https://github.com/pytest-dev/pytest/issues/5080)).
- [#5432](https://github.com/pytest-dev/pytest/issues/5432): 프로세스 내에서 pytest를 여러 번 호출할 때 단언문 재작성기가 “already imported” 경고를 내지 않도록 했습니다.
- [#5433](https://github.com/pytest-dev/pytest/issues/5433): 패키지(`__init__.py`)에서의 단언문 재작성을 수정했습니다.
- [#5444](https://github.com/pytest-dev/pytest/issues/5444): 명령줄에 전달된 첫 번째 파일의 수집이 실패할 때의 `--stepwise` 모드를 수정했습니다.
- [#5482](https://github.com/pytest-dev/pytest/issues/5482): `pytest.mark.parametrize`에 위치 인수를 2개보다 많이 전달하면 수집 오류가 발생하던, 4.6.0에서 도입된 버그를 수정했습니다.
- [#5505](https://github.com/pytest-dev/pytest/issues/5505): `-p no:terminal`을 사용하는 동안 탐색이 실패할 때 발생하던 크래시를 수정했습니다.

### 문서 개선

- [#5315](https://github.com/pytest-dev/pytest/issues/5315): `monkeypatch`로 클래스와 딕셔너리를 모킹하는 것에 대한 문서를 확장했습니다.
- [#5416](https://github.com/pytest-dev/pytest/issues/5416): run/skip 예제의 PytestUnknownMarkWarning을 수정했습니다.

## pytest 4.6.11 (2020-06-04)

### 버그 수정

- [#6334](https://github.com/pytest-dev/pytest/issues/6334): `-r` 명령줄 옵션에서 `f/F`와 `s/S` 보고 문자를 동시에 사용할 때(예: `-rFf`) 요약 항목이 두 번 나타나던 문제를 수정했습니다.

  대문자 변형은 문서화된 적이 없으며, 소문자가 권장되는 형식입니다.
- [#7310](https://github.com/pytest-dev/pytest/issues/7310): 플러그인이 일반적이지 않은 상태의 보고 객체를 반환할 때 `_pytest.terminal.pytest_report_teststatus()`에서 발생하던 `UnboundLocalError: local variable 'letter' referenced before assignment`를 수정했습니다.

  이로 인해 `pytest_report_teststatus()`가 `letter` 변수를 선언하는 if 블록 분기에 진입하지 않았습니다.

  수정 방법은 연속된 if 블록 앞에서 `letter`의 초깃값을 설정하여 항상 값을 갖도록 하는 것이었습니다.

## pytest 4.6.10 (2020-05-08)

### 기능

- [#6870](https://github.com/pytest-dev/pytest/issues/6870): `pytest.main()`에 전달된 인수를 변경 없이 담고 있는 새로운 `Config.invocation_args` 어트리뷰트입니다.

  비고: 이는 엄밀히 말하면 새 기능이며 [정책](https://docs.pytest.org/en/7.0.x/py27-py34-deprecation.html#what-goes-into-4-6-x-releases)에 따르면 백포트되지 않았어야 하지만, `pytest-xdist`와의 심각한 상호 작용 문제를 해결하므로 버그 수정으로도 간주할 수 있어 이 특정 사례에서는 예외를 두었습니다.

### 사소한/내부 변경 사항

- [#6404](https://github.com/pytest-dev/pytest/issues/6404): Python 3.9에서 사용 중단된 `parser` 모듈의 사용을 제거했습니다.

## pytest 4.6.9 (2020-01-04)

### 버그 수정

- [#6301](https://github.com/pytest-dev/pytest/issues/6301): egg 기반 배포판과 `editable` 설치(`pip install --editable`)에 대한 단언문 재작성을 수정했습니다.

## pytest 4.6.8 (2019-12-19)

### 기능

- [#5471](https://github.com/pytest-dev/pytest/issues/5471): JUnit XML은 이제 testsuite 태그에 타임스탬프와 호스트 이름을 포함합니다.

### 버그 수정

- [#5430](https://github.com/pytest-dev/pytest/issues/5430): junitxml: 호출 단계에서 테스트가 실패한 경우 이제 실패한 테스트의 로그가 junit 보고서로 전달됩니다.

### 사소한/내부 변경 사항

- [#6345](https://github.com/pytest-dev/pytest/issues/6345): 더 새로운 Python 버전은 계속 colorama 업데이트를 받을 수 있도록 Python 3.4에 대해서만 `colorama`를 `0.4.1`로 고정합니다.

## pytest 4.6.7 (2019-12-05)

### 버그 수정

- [#5477](https://github.com/pytest-dev/pytest/issues/5477): `--junitxml`이 생성하는 XML 파일이 이제 `<testsuites>` 루트 요소를 올바르게 포함합니다.
- [#6044](https://github.com/pytest-dev/pytest/issues/6044): 오래된 임시 디렉터리를 제거하려 할 때, 예를 들어 여러 프로세스가 같은 디렉터리를 제거하려 할 때(예컨대 `pytest-xdist`에서 흔함) 발생하는 `FileNotFoundError`(Python 2에서는 `OSError.errno == NOENT`) 예외를 올바르게 무시합니다.

## pytest 4.6.6 (2019-10-11)

### 버그 수정

- [#5523](https://github.com/pytest-dev/pytest/issues/5523): Python 3.8+에서 명령줄에 여러 짧은 옵션을 함께 사용하는 것(예: `-vs`)을 수정했습니다.
- [#5537](https://github.com/pytest-dev/pytest/issues/5537): Python 3.8+에서 `importlib_metadata` 백포트를 표준 라이브러리의 `importlib.metadata`로 교체했습니다.
- [#5806](https://github.com/pytest-dev/pytest/issues/5806): `--pastebin`으로 bpaste.net에 업로드할 때 사용되는 “lexer”를 “text”로 수정했습니다.
- [#5902](https://github.com/pytest-dev/pytest/issues/5902): `attrs>=19.2`에서 사용 중단된 `cmp` 어트리뷰트에 대한 경고를 수정했습니다.

### 사소한/내부 변경 사항

- [#5801](https://github.com/pytest-dev/pytest/issues/5801): python4가 등장할 경우를 대비하여 (`flake8-2020`이 감지한) 파이썬 버전 검사를 수정했습니다.

## pytest 4.6.5 (2019-08-05)

### 버그 수정

- [#4344](https://github.com/pytest-dev/pytest/issues/4344): “__init__.py”만 있는 패키지를 수집하려 할 때 발생하던 RuntimeError/StopIteration을 수정했습니다.
- [#5478](https://github.com/pytest-dev/pytest/issues/5478): `pytest.raises`와 함께 예외에 유니코드 문자열을 사용할 때 발생하던 인코딩 오류를 수정했습니다.
- [#5524](https://github.com/pytest-dev/pytest/issues/5524): `tmp_path`와 `tmpdir`이 읽기 전용으로 표시된 파일이 들어 있는 디렉터리를 제거하지 않아, `--basetemp` 옵션으로 두 번째 실행할 때 pytest가 크래시할 수 있던 문제를 수정했습니다.
- [#5547](https://github.com/pytest-dev/pytest/issues/5547): `--step-wise`가 이제 `xfail(strict=True)` 마커를 올바르게 처리합니다.
- [#5650](https://github.com/pytest-dev/pytest/issues/5650): ini 설정 파일 파싱에 실패할 때의 출력을 개선했습니다.

## pytest 4.6.4 (2019-06-28)

### 버그 수정

- [#5404](https://github.com/pytest-dev/pytest/issues/5404): 더 쉬운 디버깅을 위해, 깨진 객체를 언래핑하려다 예외가 발생하면 경고를 발생시킵니다([#5080](https://github.com/pytest-dev/pytest/issues/5080)).
- [#5444](https://github.com/pytest-dev/pytest/issues/5444): 명령줄에 전달된 첫 번째 파일의 수집이 실패할 때의 `--stepwise` 모드를 수정했습니다.
- [#5482](https://github.com/pytest-dev/pytest/issues/5482): `pytest.mark.parametrize`에 위치 인수를 2개보다 많이 전달하면 수집 오류가 발생하던, 4.6.0에서 도입된 버그를 수정했습니다.
- [#5505](https://github.com/pytest-dev/pytest/issues/5505): `-p no:terminal`을 사용하는 동안 탐색이 실패할 때 발생하던 크래시를 수정했습니다.

## pytest 4.6.3 (2019-06-11)

### 버그 수정

- [#5383](https://github.com/pytest-dev/pytest/issues/5383): `--log-cli-level`을 사용할 때 `-q`가 다시 수집된 항목(`--collect-only`)의 스타일에 영향을 줍니다.
- [#5389](https://github.com/pytest-dev/pytest/issues/5389): `files` 어트리뷰트가 `None`인 `importlib_metadata.PathDistribution`에 대한 [#5063](https://github.com/pytest-dev/pytest/pull/5063)의 회귀를 수정했습니다.
- [#5390](https://github.com/pytest-dev/pytest/issues/5390): `TestCase` 항목의 `obj` 어트리뷰트가 더 이상 메서드에 바인딩되지 않던 회귀를 수정했습니다.

## pytest 4.6.2 (2019-06-03)

### 버그 수정

- [#5370](https://github.com/pytest-dev/pytest/issues/5370): 중첩 컴프리헨션에서의 `NameError`를 수정하기 위해 `all()`의 전개를 되돌렸습니다.
- [#5371](https://github.com/pytest-dev/pytest/issues/5371): `if`가 있는 제너레이터의 잘못된 처리를 수정하기 위해 `all()`의 전개를 되돌렸습니다.
- [#5372](https://github.com/pytest-dev/pytest/issues/5372): 표현식에서 `all()`을 사용할 때의 잘못된 단언을 수정하기 위해 `all()`의 전개를 되돌렸습니다.

## pytest 4.6.1 (2019-06-02)

### 버그 수정

- [#5354](https://github.com/pytest-dev/pytest/issues/5354): argvalues가 이터레이터일 때의 `pytest.mark.parametrize`를 수정했습니다.
- [#5358](https://github.com/pytest-dev/pytest/issues/5358): 제너레이터가 아닌 것도 다루도록 `all()` 호출의 단언문 재작성을 수정했습니다.

## pytest 4.6.0 (2019-05-31)

### 중요

`4.6.X` 시리즈는 **Python 2와 Python 3.4**를 지원하는 마지막 시리즈입니다.

자세한 내용은 [Python 2.7 및 3.4 지원 계획](https://docs.pytest.org/en/7.0.x/py27-py34-deprecation.html)을 참고하세요.

### 기능

- [#4559](https://github.com/pytest-dev/pytest/issues/4559): Junit XML 파일에 통과한 테스트의 출력을 로깅할지 여부를 활성화하거나 비활성화하는 `junit_log_passing_tests` ini 값을 추가했습니다.
- [#4956](https://github.com/pytest-dev/pytest/issues/4956): pytester의 `testdir.spawn`이 `tmpdir`을 HOME/USERPROFILE 디렉터리로 사용합니다.
- [#5062](https://github.com/pytest-dev/pytest/issues/5062): 특히 제너레이터 표현식을 사용할 때 더 나은 실패 메시지를 제공하기 위해, 단언문 재작성에서 `all` 호출을 완전한 for 루프로 전개합니다.
- [#5063](https://github.com/pytest-dev/pytest/issues/5063): 성능과 임포트 시간을 개선하기 위해 엔트리 포인트 감지에 `pkg_resources` 대신 `importlib-metadata`를 사용하도록 전환했습니다.
- [#5091](https://github.com/pytest-dev/pytest/issues/5091): `--help`의 ini 옵션 출력이 개선되었습니다.
- [#5269](https://github.com/pytest-dev/pytest/issues/5269): `pytest.importorskip`이 이제 기본 `reason`에 `ImportError`를 포함합니다.
- [#5311](https://github.com/pytest-dev/pytest/issues/5311): 실패한 각 테스트에 대해 출력되는 캡처된 로그가 ColoredLevelFormatter를 사용하여 서식화됩니다.
- [#5312](https://github.com/pytest-dev/pytest/issues/5312): Python 3에서 여러 줄 로그 메시지의 서식을 개선했습니다.

### 버그 수정

- [#2064](https://github.com/pytest-dev/pytest/issues/2064): 디버깅 플러그인이 이제 래핑된 `Pdb` 클래스(`--pdbcls`)를 필요할 때 임포트합니다.
- [#4908](https://github.com/pytest-dev/pytest/issues/4908): `pytest_enter_pdb` 훅이 사후 디버깅(`--pdb`)에서도 호출됩니다.
- [#5036](https://github.com/pytest-dev/pytest/issues/5036): 다른 매개변수화된 픽스처에 의존하는 픽스처가 잘못 매개변수화되던 문제를 수정했습니다.
- [#5256](https://github.com/pytest-dev/pytest/issues/5256): 짝이 없는 서로게이트 유니코드 문자를 Jython에서 표현할 수 없어 발생하는 내부 오류를 처리합니다.
- [#5257](https://github.com/pytest-dev/pytest/issues/5257): `sys.stdout.mode`는 텍스트 스트림이므로 `'b'`를 포함하지 않도록 보장합니다.
- [#5278](https://github.com/pytest-dev/pytest/issues/5278): `-p no:python`을 사용하여 Pytest의 내부 python 플러그인을 다시 비활성화할 수 있습니다.
- [#5286](https://github.com/pytest-dev/pytest/issues/5286): 매개변수화된 테스트에서 테스트 ID 리스트를 사용할 때 `disable_test_id_escaping_and_forfeit_all_rights_to_community_support` 옵션이 동작하지 않던 문제를 수정했습니다.
- [#5330](https://github.com/pytest-dev/pytest/issues/5330): `__init__` 및 `__new__` 메서드가 있는 테스트 클래스에 대해 `PytestCollectionWarning` 메시지를 낼 때, 문제를 더 쉽게 찾을 수 있도록 수집 중인 테스트 모듈을 표시합니다.
- [#5333](https://github.com/pytest-dev/pytest/issues/5333): `--lf`가 선택되지 않은 테스트 중 실패가 알려진 모든 테스트를 다시 실행하지 않던 4.5.0의 회귀를 수정했습니다.

### 문서 개선

- [#5250](https://github.com/pytest-dev/pytest/issues/5250): `monkeypatch`와 함께 `setenv` 및 `delenv`를 사용하는 방법에 대한 문서를 확장했습니다.

## pytest 4.5.0 (2019-05-11)

### 기능

- [#4826](https://github.com/pytest-dev/pytest/issues/4826): 알 수 없는 마크를 데코레이터로 사용하면 이제 경고가 발생합니다. 이는 흔히 오타 때문이며, 테스트가 조용히 깨지는 결과로 이어질 수 있습니다.
- [#4907](https://github.com/pytest-dev/pytest/issues/4907): XFail 이유를 JUnitXML 메시지 필드의 일부로 표시합니다.
- [#5013](https://github.com/pytest-dev/pytest/issues/5013): 크래시 보고의 메시지가 이제 터미널 너비에 맞게 잘려 테스트 요약에 표시됩니다.
- [#5023](https://github.com/pytest-dev/pytest/issues/5023): 테스트 스위트에서 알 수 없는 마커(예: 설정 파일의 [`markers`](reference/reference.md#confval-markers) 옵션을 사용하여 등록하지 않은 마커)가 사용되면 오류를 일으키는 새로운 플래그 `--strict-markers`입니다.

  기존 `--strict` 옵션은 현재 같은 동작을 하지만, 향후 추가 검사를 위해 확장될 수 있습니다.
- [#5026](https://github.com/pytest-dev/pytest/issues/5026): 시퀀스와 딕셔너리에 대한 단언 실패 메시지에 이제 서로 다른 항목의 수가 포함됩니다.
- [#5034](https://github.com/pytest-dev/pytest/issues/5034): `--lf`와 `--ff`(run-last-failure)의 보고를 개선했습니다.
- [#5035](https://github.com/pytest-dev/pytest/issues/5035): `--cache-show` 옵션/동작이 일치하는 캐시 항목만 표시하기 위한 선택적 glob을 받습니다.
- [#5059](https://github.com/pytest-dev/pytest/issues/5059): pytester의 `Testdir.run()`과 `Testdir.popen()`에 표준 입력(stdin)을 지정할 수 있습니다.
- [#5068](https://github.com/pytest-dev/pytest/issues/5068): `-r` 옵션에 짧은 테스트 요약에 (통과한 것을 포함한) 모든 보고를 표시하는 `A`가 추가되었습니다.
- [#5108](https://github.com/pytest-dev/pytest/issues/5108): 짧은 테스트 요약이 출력이 있는 통과 항목(`-rP`) 뒤에 표시됩니다.
- [#5172](https://github.com/pytest-dev/pytest/issues/5172): `--last-failed`(`--lf`) 옵션이 더 똑똑해져서, 이제 이전 실행에서 어떤 테스트 파일의 모든 테스트가 통과했다면 그 파일 전체를 건너뛰어 수집 속도를 크게 높입니다.
- [#5177](https://github.com/pytest-dev/pytest/issues/5177): 메시지가 아니라 클래스를 기준으로 경고를 더 쉽게 필터링할 수 있도록 새로운 구체적인 `PytestWarning` 경고 서브클래스를 도입했습니다. 새로운 서브클래스는 다음과 같습니다:

  - `PytestAssertRewriteWarning`
  - `PytestCacheWarning`
  - `PytestCollectionWarning`
  - `PytestConfigWarning`
  - `PytestUnhandledCoroutineWarning`
  - `PytestUnknownMarkWarning`
- [#5202](https://github.com/pytest-dev/pytest/issues/5202): 새로운 세션 스코프 픽스처 `record_testsuite_property`를 사용하면 `junitxml` 플러그인으로 `testsuite` 수준에서 `<property>` 태그를 기록할 수 있습니다.

  `record_property` 및 `record_xml_attribute`가 기록하는 프로퍼티와 달리, 생성된 XML은 최신 xunit 표준과 호환됩니다.
- [#5214](https://github.com/pytest-dev/pytest/issues/5214): 가독성을 높이기 위해 기본 로깅 형식이 변경되었습니다. 다음은 이전 로깅 메시지의 예입니다:

  ```python
  test_log_cli_enabled_disabled.py    3 CRITICAL critical message logged by test
  ```

  이제 다음과 같이 바뀌었습니다:

  ```python
  CRITICAL root:test_log_cli_enabled_disabled.py:3 critical message logged by test
  ```

  형식은 [`log_format`](reference/reference.md#confval-log_format) 설정 옵션을 통해 변경할 수 있습니다.
- [#5220](https://github.com/pytest-dev/pytest/issues/5220): `--fixtures`가 이제 `"function"` 이외의 스코프에 대해 픽스처 스코프도 표시합니다.

### 버그 수정

- [#5113](https://github.com/pytest-dev/pytest/issues/5113): `pytest_collect_modifyitems`를 훅 래퍼로 사용하는 플러그인에서 선택 해제된 항목이 이제 올바르게 보고됩니다.
- [#5144](https://github.com/pytest-dev/pytest/issues/5144): 사용법 오류가 있으면 이제 예상대로 `pytest_sessionfinish` 훅에서 `exitstatus`가 `EXIT_USAGEERROR`로 설정됩니다.
- [#5235](https://github.com/pytest-dev/pytest/issues/5235): pdb 래퍼에서 `outcome.exit`이 더 이상 `EOF`에는 사용되지 않고 `quit`에만 사용됩니다.

### 문서 개선

- [#4935](https://github.com/pytest-dev/pytest/issues/4935): 마크 등록과 `--strict`의 효과에 대한 문서를 확장했습니다.

### 사소한/내부 변경 사항

- [#4942](https://github.com/pytest-dev/pytest/issues/4942): `logging.raiseExceptions`가 더 이상 `False`로 설정되지 않습니다.
- [#5013](https://github.com/pytest-dev/pytest/issues/5013): pytest는 이제 더 정확한 터미널 출력을 위해 유니코드 문자 크기를 올바르게 추적하려고 [wcwidth](https://pypi.org/project/wcwidth)에 의존합니다.
- [#5059](https://github.com/pytest-dev/pytest/issues/5059): pytester의 `Testdir.popen()`이 이제 `stdout`과 `stderr`을 기본값(`subprocess.PIPE`)이 있는 키워드 인수로 사용합니다.
- [#5069](https://github.com/pytest-dev/pytest/issues/5069): 터미널의 짧은 테스트 요약 코드가 terminal 플러그인으로 옮겨졌습니다.
- [#5082](https://github.com/pytest-dev/pytest/issues/5082): pytester 플러그인의 여러 메서드에서 kwargs의 유효성 검사를 개선했습니다.
- [#5202](https://github.com/pytest-dev/pytest/issues/5202): `record_property`는 이제 `junit_family=xunit2`와 함께 사용하면 `PytestWarning`을 발생시킵니다. 이 픽스처는 `property` 태그를 `testcase`의 자식으로 생성하는데, 이는 가장 [최신 스키마](https://github.com/jenkinsci/xunit-plugin/blob/master/src/main/resources/org/jenkinsci/plugins/xunit/types/model/xsd/junit-10.xsd)에 따르면 허용되지 않습니다.
- [#5239](https://github.com/pytest-dev/pytest/issues/5239): `1.0`이 릴리스될 때 자동으로 업데이트되지 않도록 `pluggy`를 `< 1.0`으로 고정합니다. 호환성이 깨지는 변경이 계획되어 있으며, pytest가 `pluggy 1.0`을 올바르게 지원하도록 보장하기 위한 것입니다.

## pytest 4.4.2 (2019-05-08)

### 버그 수정

- [#5089](https://github.com/pytest-dev/pytest/issues/5089): `showlocals`와 상세 출력이 모두 활성화된 상태에서 `__repr__` 함수의 오류로 인해 발생하던 크래시를 수정했습니다.
- [#5139](https://github.com/pytest-dev/pytest/issues/5139): ‘terminal’ 플러그인에 대한 코어의 의존성을 제거했습니다.
- [#5229](https://github.com/pytest-dev/pytest/issues/5229): `0.10.0`에서 추가된 `importlib-metadata` 의존성을 되돌린 `pluggy>=0.11.0`을 요구합니다. `importlib-metadata` 패키지는 egg로 설치되면 임포트할 수 없으며, 테스트 의존성을 설치하기 위해 `setup.py`에 의존할 때 문제를 일으킵니다.

### 문서 개선

- [#5171](https://github.com/pytest-dev/pytest/issues/5171): 문서: `pytest_ignore_collect`, `pytest_collect_directory`, `pytest_collect_file`, `pytest_pycollect_makemodule` 훅의 ‘path’ 매개변수에 대해 문서화된 타입이 이제 `py.path.local`입니다
- [#5188](https://github.com/pytest-dev/pytest/issues/5188): `--runxfail` 플래그의 도움말을 개선했습니다.

### 사소한/내부 변경 사항

- [#5182](https://github.com/pytest-dev/pytest/issues/5182): 내부용이며 사용되지 않는 `_pytest.deprecated.MARK_INFO_ATTRIBUTE`를 제거했습니다.

## pytest 4.4.1 (2019-04-15)

### 버그 수정

- [#5031](https://github.com/pytest-dev/pytest/issues/5031): pytester의 `testdir` 픽스처를 사용할 때 환경 변수가 올바르게 복원됩니다.
- [#5039](https://github.com/pytest-dev/pytest/issues/5039): 4.0.0에서 로컬 모듈에 대해 동작하지 않게 된 `--pdbcls`의 회귀를 수정했습니다.
- [#5092](https://github.com/pytest-dev/pytest/issues/5092): `pytest.param(...)`에 알 수 없는 키워드가 전달되면 경고를 발생시킵니다.
- [#5098](https://github.com/pytest-dev/pytest/issues/5098): 네임스페이스 패키지를 사용할 때 필요하므로 `monkeypatch.syspath_prepend`에서 임포트 캐시를 무효화합니다.

## pytest 4.4.0 (2019-03-29)

### 기능

- [#2224](https://github.com/pytest-dev/pytest/issues/2224): 적절한 비동기 플러그인(`pytest-asyncio` 또는 `pytest-trio` 등)이 설치되어 있지 않으면 `async` 테스트 함수를 건너뛰고 경고를 발생시킵니다.

  이전에는 `async` 함수가 전혀 실행되지 않는데도 “passed”로 표시되었습니다.
- [#2482](https://github.com/pytest-dev/pytest/issues/2482): 매개변수화된 값에서 ascii 이스케이프를 비활성화하는 새로운 `disable_test_id_escaping_and_forfeit_all_rights_to_community_support` 옵션을 포함했습니다. 이는 일련의 문제를 일으킬 수 있으며, 이름에서 분명히 알 수 있듯이 사용에 따른 위험은 사용자가 감수해야 합니다.
- [#4718](https://github.com/pytest-dev/pytest/issues/4718): `-p` 옵션을 이제 모듈 이름뿐만 아니라 엔트리 포인트 이름으로도 플러그인을 조기 로드하는 데 사용할 수 있습니다.

  이로써 명령줄에서 `pytest-cov` 같은 외부 플러그인을 조기 로드할 수 있습니다:

  ```python
  pytest -p pytest_cov
  ```
- [#4855](https://github.com/pytest-dev/pytest/issues/4855): `--pdbcls` 옵션이 이제 모듈 어트리뷰트를 통한 클래스(예: [pdbpp](https://pypi.org/project/pdbpp)의 `pdb:pdb.Pdb`)를 처리하며, 유효성 검사가 개선되었습니다.
- [#4875](https://github.com/pytest-dev/pytest/issues/4875): [`testpaths`](reference/reference.md#confval-testpaths) 설정 옵션이 적용되는 경우, 즉 디렉터리나 파일 이름이 명령줄에 명시적으로 전달되지 않은 경우, 이제 pytest 헤더의 `rootdir` 및 `inifile` 줄 옆에 표시됩니다.

  또한 `inifile`은 이제 빈 `inifile:` 문자열 대신 설정 파일이 있을 때만 표시됩니다.
- [#4911](https://github.com/pytest-dev/pytest/issues/4911): 이제 `pytest.skip()`을 사용하여 doctest를 동적으로 건너뛸 수 있습니다.
- [#4920](https://github.com/pytest-dev/pytest/issues/4920): [#1367](https://github.com/pytest-dev/pytest/issues/1367)에서 논의된 대로 unittest 서브테스트 지원과 새로운 `subtests` 픽스처를 추가하는 [pytest-subtests](https://github.com/pytest-dev/pytest-subtests) 플러그인을 구현할 수 있도록 내부 리팩터링이 이루어졌습니다.

  내부 리팩터링에 대한 자세한 내용은 관련 PR의 세부 정보를 참고하세요.
- [#4931](https://github.com/pytest-dev/pytest/issues/4931): pytester의 `LineMatcher`가 전달된 줄이 시퀀스인지 단언합니다.
- [#4936](https://github.com/pytest-dev/pytest/issues/4936): `-p no:plug` 뒤에 오는 `-p plug`를 처리합니다.

  이는 명령줄 등에서 (예를 들어 “addopts”에서) 차단된 플러그인을 재정의하는 데 사용할 수 있습니다.
- [#4951](https://github.com/pytest-dev/pytest/issues/4951): `pdb.set_trace()`를 사용하면서 픽스처(capsys, capfs)를 통해서만 캡처할 때 출력 캡처가 올바르게 처리됩니다.
- [#4956](https://github.com/pytest-dev/pytest/issues/4956): `pytester`가 테스트 실행 중에 `$HOME`과 `$USERPROFILE`을 임시 디렉터리로 설정합니다.

  이로써 실제 사용자의 홈 디렉터리에서 설정 파일을 로드하지 않도록 보장합니다.
- [#4980](https://github.com/pytest-dev/pytest/issues/4980): `monkeypatch.syspath_prepend`와 `testdir.syspathinsert`에서 (`pkg_resources.fixup_namespace_packages`를 통해) 네임스페이스 패키지가 더 잘 처리됩니다.
- [#4993](https://github.com/pytest-dev/pytest/issues/4993): stepwise 플러그인이 이제 상태 정보를 보고합니다.
- [#5008](https://github.com/pytest-dev/pytest/issues/5008): `setup.cfg` 파일에 `[tool:pytest]`와 더 이상 지원되지 않는 `[pytest]` 섹션이 함께 있으면, pytest는 `[pytest]`를 무시하고 `[tool:pytest]`를 사용합니다. 이전에는 무조건 오류를 냈습니다.

  이로써 플러그인이 이전 pytest 버전을 지원하기가 더 간단해집니다.

### 버그 수정

- [#1895](https://github.com/pytest-dev/pytest/issues/1895): `request.getfixturevalue()`를 통해 동적으로 요청된 픽스처가 이를 요청한 픽스처보다 먼저 정리될 수 있던 버그를 수정했습니다.
- [#4851](https://github.com/pytest-dev/pytest/issues/4851): pytester는 이제 `testdir.runpytest()`에서 외부 옵션을 사용하지 않도록 `PYTEST_ADDOPTS`를 해제합니다.
- [#4903](https://github.com/pytest-dev/pytest/issues/4903): 재작성된 `.pyc` 파일에서 2038년 이후의 연도에 대해 올바른 수정 시간을 사용합니다.
- [#4928](https://github.com/pytest-dev/pytest/issues/4928): `ScopeMismatch` 오류의 줄 오프셋을 수정했습니다.
- [#4957](https://github.com/pytest-dev/pytest/issues/4957): `-p no:plugin`이 이제 기본 (내부) 플러그인에 대해서도 올바르게 처리됩니다. 예: `-p no:capture`.

  이전에는 항상 로드(임포트)되어, 예를 들어 `capfd` 픽스처를 사용할 수 있었습니다.
- [#4968](https://github.com/pytest-dev/pytest/issues/4968): [pdbpp](https://pypi.org/project/pdbpp)에서 `debug` 명령 뒤에 사용된 pdb `quit` 명령이 올바르게 처리됩니다.
- [#4975](https://github.com/pytest-dev/pytest/issues/4975): `-qq` 옵션이 `-v`로 잘못 해석되던 문제를 수정했습니다.
- [#4978](https://github.com/pytest-dev/pytest/issues/4978): `outcomes.Exit`이 더 이상 `assertrepr_compare`에서 삼켜지지 않습니다.
- [#4988](https://github.com/pytest-dev/pytest/issues/4988): 세션이 끝날 때 logging의 파일 핸들러를 명시적으로 닫습니다.
- [#5003](https://github.com/pytest-dev/pytest/issues/5003): 마크 수집 오류의 줄 오프셋을 수정했습니다(하나 차이 오류).

### 문서 개선

- [#4974](https://github.com/pytest-dev/pytest/issues/4974): 사용 가능 범위의 제한을 언급하도록 `pytest_cmdline_parse` 훅의 문서를 업데이트했습니다

### 사소한/내부 변경 사항

- [#4718](https://github.com/pytest-dev/pytest/issues/4718): 이제 `pluggy>=0.9`가 필요합니다.
- [#4815](https://github.com/pytest-dev/pytest/issues/4815): 이제 Python 2.7에서 `funcsigs>=1.0`이 필요합니다.
- [#4829](https://github.com/pytest-dev/pytest/issues/4829): `yield` 테스트와 관련하여 남아 있던 일부 내부 코드가 제거되었습니다.
- [#4890](https://github.com/pytest-dev/pytest/issues/4890): pytester 플러그인에서 내부적으로 사용되지 않는 `anypython` 픽스처를 제거했습니다.
- [#4912](https://github.com/pytest-dev/pytest/issues/4912): Sphinx 2.0을 지원하기 위해 사용 중단된 Sphinx 지시문 `add_description_unit()`을 제거하고 sphinx-removed-in을 >= 0.2.0으로 고정합니다.
- [#4913](https://github.com/pytest-dev/pytest/issues/4913): 사용자 정의 `PYTHONPATH`로 pytest 테스트를 호출할 때의 문제를 수정했습니다.
- [#4965](https://github.com/pytest-dev/pytest/issues/4965): 새로운 **실험적** 훅 `pytest_report_to_serializable`과 `pytest_report_from_serializable`입니다.

  이 훅은 `pytest-xdist`, `pytest-subtests`, 그리고 resultlog의 대체 도구가 보고를 직렬화하고 사용자 정의하는 데 사용할 것입니다.

  이들은 실험적입니다. 즉, 향후 패치 릴리스에서 경고 없이 세부 사항이 변경되거나 완전히 제거될 수도 있습니다.

  플러그인 작성자와 사용자 모두의 피드백을 환영합니다.
- [#4987](https://github.com/pytest-dev/pytest/issues/4987): `Collector.repr_failure`가 `--tb` 옵션을 존중하지만, 이제 (`auto`일 때) 기본값은 `short`입니다.

## pytest 4.3.1 (2019-03-11)

### 버그 수정

- [#4810](https://github.com/pytest-dev/pytest/issues/4810): `pytest_runtest_logreport()` 안의 로깅 메시지가 이제 올바르게 캡처되어 표시됩니다.
- [#4861](https://github.com/pytest-dev/pytest/issues/4861): 캡처가 비활성화되었을 때와 같은 방식으로 동작하도록, 캡처된 출력에 쓰이는 내용의 유효성 검사를 개선했습니다.
- [#4898](https://github.com/pytest-dev/pytest/issues/4898): `testdir.copy_example`의 `AttributeError: FixtureRequest has no 'confg' attribute` 버그를 수정했습니다.

### 사소한/내부 변경 사항

- [#4768](https://github.com/pytest-dev/pytest/issues/4768): 최상위 수준에서 pkg_resources를 임포트하지 않도록 했습니다.

## pytest 4.3.0 (2019-02-16)

### 사용 중단

- [#4724](https://github.com/pytest-dev/pytest/issues/4724): `pytest.warns()`가 이제 알 수 없는 키워드 인수를 받으면 경고를 발생시킵니다.

  이는 향후 오류로 변경될 것입니다.

### 기능

- [#2753](https://github.com/pytest-dev/pytest/issues/2753): argparse의 사용법 오류가 pytest의 `UsageError`로 매핑됩니다.
- [#3711](https://github.com/pytest-dev/pytest/issues/3711): Unix 셸 스타일 와일드카드로 테스트 모듈을 제외하는 `--ignore-glob` 매개변수를 추가했습니다. `conftest.py`에서 Unix 셸 스타일 와일드카드로 테스트 모듈을 제외하는 [`collect_ignore_glob`](reference/reference.md#globalvar-collect_ignore_glob)를 추가했습니다.
- [#4698](https://github.com/pytest-dev/pytest/issues/4698): Python 2.7과 3.4가 pytest 5.0에서 지원되지 않는다는 경고가 제거되었습니다.

  결국 이 경고는 실제로 유용하기보다 성가신 것으로 판단되었으며, 해당 Python 버전에서는 `pip`가 pytest 5.0을 설치하지 않으므로 사용자에게 문제가 없을 것입니다.
- [#4707](https://github.com/pytest-dev/pytest/issues/4707): 새로운 `set_log_path()` 메서드를 사용하여 훅에서 `log_file` 경로를 설정할 수 있습니다.

### 버그 수정

- [#4651](https://github.com/pytest-dev/pytest/issues/4651): `UsageError`가 있어도 `--help`와 `--version`이 처리됩니다.
- [#4782](https://github.com/pytest-dev/pytest/issues/4782): 패키지에서 깨진 심볼릭 링크를 수집할 때 발생하던 `AssertionError`를 수정했습니다.

## pytest 4.2.1 (2019-02-12)

### 버그 수정

- [#2895](https://github.com/pytest-dev/pytest/issues/2895): `pytest_report_collectionfinish` 훅이 이제 `--collect-only`에서도 호출됩니다.
- [#3899](https://github.com/pytest-dev/pytest/issues/3899): 임포트된 패키지에 `pytest_plugins.py` 하위 모듈이 있을 때 `UsageError`를 발생시키지 않습니다.
- [#4347](https://github.com/pytest-dev/pytest/issues/4347): 재귀 디버깅과 함께 pdb++를 사용할 때의 출력 캡처를 수정했습니다.
- [#4592](https://github.com/pytest-dev/pytest/issues/4592): 상위 `conftest.py`를 통한 `collect_ignore`의 처리를 수정했습니다.
- [#4700](https://github.com/pytest-dev/pytest/issues/4700): 서브클래스에 적용된 `unittest.skip()` 데코레이터로 모든 테스트를 건너뛰더라도 서브클래스에서 `setUpClass`가 항상 호출되던 회귀를 수정했습니다.
- [#4739](https://github.com/pytest-dev/pytest/issues/4739): 함수가 문자열이 아닌 값을 반환할 때의 `parametrize(... ids=<function>)`를 수정했습니다.
- [#4745](https://github.com/pytest-dev/pytest/issues/4745): `__init__.py`와 테스트 파일을 전달할 때 인수의 수집을 수정/개선했습니다.
- [#4770](https://github.com/pytest-dev/pytest/issues/4770): Python 2.7 호환성을 위해 필요한 경우 `more_itertools`가 이제 <6.0.0으로 제한됩니다.
- [#526](https://github.com/pytest-dev/pytest/issues/526): 실제 소스에 대한 심볼릭 링크가 있는 빌드 디렉터리에서 실행할 때 발생하던 “ValueError: Plugin already registered” 예외를 수정했습니다.

### 문서 개선

- [#3899](https://github.com/pytest-dev/pytest/issues/3899): 플러그인을 포함하는 사용자 모듈의 이름으로 `pytest_plugins`를 사용해서는 안 된다는 참고 사항을 `plugins.rst`에 추가했습니다.
- [#4324](https://github.com/pytest-dev/pytest/issues/4324): `raises`와 `does_not_raise`를 사용하여 조건부로 예외를 발생시키는 매개변수화된 테스트를 작성하는 방법을 문서화했습니다.
- [#4709](https://github.com/pytest-dev/pytest/issues/4709): `pytest.warns`를 사용할 때 테스트 실패 메시지를 사용자 정의하는 방법을 문서화했습니다.

### 사소한/내부 변경 사항

- [#4741](https://github.com/pytest-dev/pytest/issues/4741): TerminalReporter 플러그인의 상세 수준 관련 어트리뷰트 일부가 이제 읽기 전용 프로퍼티입니다.

## pytest 4.2.0 (2019-01-30)

### 기능

- [#3094](https://github.com/pytest-dev/pytest/issues/3094): [고전적인 xunit 스타일](how-to/xunit_setup.md)의 함수와 메서드가 이제 *autouse* 픽스처의 스코프를 따릅니다.

  이로써 세션 스코프 autouse 픽스처보다 `setup_method`가 먼저 호출되는 것과 같은 여러 뜻밖의 문제가 해결됩니다(예는 [#517](https://github.com/pytest-dev/pytest/issues/517)을 참고하세요).
- [#4627](https://github.com/pytest-dev/pytest/issues/4627): Python 2.7 및 3.4에서 실행할 때, pytest 5.0이 더 이상 해당 Python 버전을 지원하지 않는다는 메시지를 테스트 세션 끝에 표시합니다.
- [#4660](https://github.com/pytest-dev/pytest/issues/4660): `-k` 또는 `-m` 플래그를 사용하면 이제 *선택된* 테스트의 수도 표시됩니다.
- [#4688](https://github.com/pytest-dev/pytest/issues/4688): `pytest_report_teststatus` 훅이 이제 `config` 매개변수도 받을 수 있습니다.
- [#4691](https://github.com/pytest-dev/pytest/issues/4691): `pytest_terminal_summary` 훅이 이제 `config` 매개변수도 받을 수 있습니다.

### 버그 수정

- [#3547](https://github.com/pytest-dev/pytest/issues/3547): `--junitxml`이 Jenkins xUnit과 호환되는 XML을 생성할 수 있습니다. `junit_family` INI 옵션은 이전 스타일의 출력을 생성하는 `legacy|xunit1`과, <https://github.com/jenkinsci/xunit-plugin/blob/xunit-2.3.2/src/main/resources/org/jenkinsci/plugins/xunit/types/model/xsd/junit-10.xsd> 를 더 엄격하게 준수하는 `xunit2`를 받습니다.
- [#4280](https://github.com/pytest-dev/pytest/issues/4280): 특히 `--trace`를 사용할 때 pdb에서 종료하는 동작을 개선했습니다.

  `pdb.set_trace()` 이후 `q[quit]`을 사용하면 pytest도 종료됩니다.
- [#4402](https://github.com/pytest-dev/pytest/issues/4402): 경고 요약이 이제 테스트 ID가 아니라 메시지별로 경고를 묶습니다.

  이로써 출력이 더 간결해지고, 얼마나 많은 테스트가 해당 코드를 호출하는지가 아니라 실제로 얼마나 많은 코드가 경고를 생성하는지에 대한 전반적인 상황을 더 잘 전달합니다.
- [#4536](https://github.com/pytest-dev/pytest/issues/4536): `monkeypatch.delattr`가 `staticmethod`/`classmethod` 같은 클래스 디스크립터를 처리합니다.
- [#4649](https://github.com/pytest-dev/pytest/issues/4649): 키워드 표현식에서 마크가 키워드로 간주되던 동작을 복원했습니다.
- [#4653](https://github.com/pytest-dev/pytest/issues/4653): `tmp_path` 픽스처와 기타 관련 픽스처가 해석된 경로(즉 실제 경로)를 제공합니다
- [#4667](https://github.com/pytest-dev/pytest/issues/4667): `pytest_terminal_summary`가 하드코딩된 문자열 대신 `pytest_report_teststatus` 훅의 결과를 사용합니다.
- [#4669](https://github.com/pytest-dev/pytest/issues/4669): Python 2에서 비 ascii 문자를 포함하는 `unittest.SkipTest` 예외를 올바르게 처리합니다.
- [#4680](https://github.com/pytest-dev/pytest/issues/4680): `tmpdir`과 `tmp_path` 픽스처가 같은 폴더가 되도록 보장합니다.
- [#4681](https://github.com/pytest-dev/pytest/issues/4681): `tmp_path`가 항상 실제 경로가 되도록 보장합니다.

### 사소한/내부 변경 사항

- [#4643](https://github.com/pytest-dev/pytest/issues/4643): `pytest.approx`에서 사용 중단된 `np.asscalar(a)` 대신 `a.item()`을 사용합니다.

  `np.asscalar`는 `numpy 1.16.`에서 사용 중단되었습니다.
- [#4657](https://github.com/pytest-dev/pytest/issues/4657): pylib에서 saferepr을 복사했습니다
- [#4668](https://github.com/pytest-dev/pytest/issues/4668): 다른 테스트 결과와의 일관성을 위해 teststatus 보고에서 예상된 실패를 나타내는 상세 단어가 `xfail`에서 `XFAIL`로 변경되었습니다.

## pytest 4.1.1 (2019-01-12)

### 버그 수정

- [#2256](https://github.com/pytest-dev/pytest/issues/2256): `assert a==b`와 `-vv`를 사용하면 전체 repr을 표시합니다.
- [#3456](https://github.com/pytest-dev/pytest/issues/3456): mock 객체를 무시하도록 Doctest-modules를 확장했습니다.
- [#4617](https://github.com/pytest-dev/pytest/issues/4617): 컨텍스트 관리자를 재사용할 때(예: 다중 매개변수화) 발생하던 `pytest.warns` 버그를 수정했습니다.
- [#4631](https://github.com/pytest-dev/pytest/issues/4631): `__getattr__`이 잘못되었을 때 단언문을 재작성하지 않습니다

### 문서 개선

- [#3375](https://github.com/pytest-dev/pytest/issues/3375): `setup.cfg`는 `pytest.ini`나 `tox.ini` 파일과 다른 파서를 사용하므로, 이를 사용하면 다른 도구가 크래시하거나 추적하기 어려운 문제가 발생할 수 있음을 문서화했습니다.

### 사소한/내부 변경 사항

- [#4602](https://github.com/pytest-dev/pytest/issues/4602): regen tox 환경에서 `hypothesis`를 제거했습니다.

## pytest 4.1.0 (2019-01-05)

### 제거

- [#2169](https://github.com/pytest-dev/pytest/issues/2169): `pytest.mark.parametrize`: 이전 버전에서는 id 함수가 발생시킨 오류가 억제되고 경고로 변경되었습니다. 이제는 예외가 발생한 노드, 매개변수 값, 인덱스를 알려 주는 pytest 메시지와 함께 예외가 전파됩니다.
- [#3078](https://github.com/pytest-dev/pytest/issues/3078): 레거시 내부 경고 시스템인 `config.warn`과 `Node.warn`을 제거했습니다. 이제 `pytest_logwarning`을 구현하면 경고가 발생합니다.

  코드를 업데이트하는 방법에 대한 정보는 [문서](deprecations.md#config-warn-and-node-warn-deprecated)를 참고하세요.
- [#3079](https://github.com/pytest-dev/pytest/issues/3079): yield 테스트 지원을 제거했습니다. 수집과 테스트 실행이 분리된 이후로 픽스처를 제대로 지원하지 않아 근본적으로 깨져 있기 때문입니다.

  코드를 업데이트하는 방법에 대한 정보는 [문서](deprecations.md#yield-tests-deprecated)를 참고하세요.
- [#3082](https://github.com/pytest-dev/pytest/issues/3082): `@pytest.mark.parametrize`의 값에 마크를 직접 적용하는 지원을 제거했습니다. 대신 `pytest.param`을 사용하세요.

  코드를 업데이트하는 방법에 대한 정보는 [문서](deprecations.md#marks-in-pytest-parametrize-deprecated)를 참고하세요.
- [#3083](https://github.com/pytest-dev/pytest/issues/3083): `Metafunc.addcall`을 제거했습니다. 이는 `@pytest.mark.parametrize`의 전신이 되는 메커니즘이었습니다.

  코드를 업데이트하는 방법에 대한 정보는 [문서](deprecations.md#metafunc-addcall-deprecated)를 참고하세요.
- [#3085](https://github.com/pytest-dev/pytest/issues/3085): `pytest.main`에 문자열을 전달하는 지원을 제거했습니다. 이제 항상 문자열 리스트를 전달하세요.

  코드를 업데이트하는 방법에 대한 정보는 [문서](deprecations.md#passing-command-line-string-to-pytest-main-deprecated)를 참고하세요.
- [#3086](https://github.com/pytest-dev/pytest/issues/3086): **setup.cfg** 파일의 `[pytest]` 섹션은 더 이상 지원되지 않습니다. 대신 `[tool:pytest]`를 사용하세요. `setup.cfg` 파일은 `distutils`와 함께 사용하기 위한 것이며, `pytest`라는 이름의 섹션은 충돌과 버그의 원인으로 악명 높았습니다.

  **pytest.ini**와 **tox.ini** 파일에서는 섹션이 그대로 `[pytest]`라는 점에 유의하세요.
- [#3616](https://github.com/pytest-dev/pytest/issues/3616): `node.Class/Function/Module`의 사용 중단된 호환용 프로퍼티를 제거했습니다. 이제 `pytest.Class/Function/Module`을 사용하세요.

  코드를 업데이트하는 방법에 대한 정보는 [문서](deprecations.md#internal-classes-accessed-through-node-deprecated)를 참고하세요.
- [#4421](https://github.com/pytest-dev/pytest/issues/4421): `pytest_namespace` 훅의 구현을 제거했습니다.

  코드를 업데이트하는 방법에 대한 정보는 [문서](deprecations.md#pytest-namespace-deprecated)를 참고하세요.
- [#4489](https://github.com/pytest-dev/pytest/issues/4489): `request.cached_setup`을 제거했습니다. 이는 현대적인 픽스처의 전신이 되는 메커니즘이었습니다.

  코드를 업데이트하는 방법에 대한 정보는 [문서](deprecations.md#cached-setup-deprecated)를 참고하세요.
- [#4535](https://github.com/pytest-dev/pytest/issues/4535): 사용 중단된 `PyCollector.makeitem` 메서드를 제거했습니다. 이 메서드는 오래전에 실수로 공개되었습니다.
- [#4543](https://github.com/pytest-dev/pytest/issues/4543): `pytest_funcarg__` 접두사를 사용하여 픽스처를 정의하는 지원을 제거했습니다. 대신 `@pytest.fixture` 데코레이터를 사용하세요.

  코드를 업데이트하는 방법에 대한 정보는 [문서](deprecations.md#pytest-funcarg-prefix-deprecated)를 참고하세요.
- [#4545](https://github.com/pytest-dev/pytest/issues/4545): 픽스처를 직접 호출하면 이제 경고 대신 항상 오류가 발생합니다.

  코드를 업데이트하는 방법에 대한 정보는 [문서](deprecations.md#calling-fixtures-directly-deprecated)를 참고하세요.
- [#4546](https://github.com/pytest-dev/pytest/issues/4546): 반환값을 존재 여부 확인 이상으로는 사용할 수 없었던 `Node.get_marker(name)`을 제거했습니다.

  대체 수단으로 `Node.get_closest_marker(name)`을 사용하세요.
- [#4547](https://github.com/pytest-dev/pytest/issues/4547): 사용 중단된 `record_xml_property` 픽스처가 제거되었습니다. 대신 더 범용적인 `record_property`를 사용하세요.

  자세한 내용은 [문서](deprecations.md#record-xml-property-deprecated)를 참고하세요.
- [#4548](https://github.com/pytest-dev/pytest/issues/4548): 최상위가 아닌(즉 `rootdir`에 있지 않은) `conftest.py` 파일에 `pytest_plugins` 변수가 정의되어 있으면 이제 오류가 발생합니다.

  자세한 내용은 [문서](deprecations.md#pytest-plugins-in-non-top-level-conftest-files-deprecated)를 참고하세요.
- [#891](https://github.com/pytest-dev/pytest/issues/891): `testfunction.markername` 어트리뷰트를 제거했습니다. 이를 순회하려면 `Node.iter_markers(name=None)`을 사용하세요.

### 사용 중단

- [#3050](https://github.com/pytest-dev/pytest/issues/3050): `pytest.config` 전역 변수를 사용 중단했습니다.

  근거는 [pytest.config 전역 객체](deprecations.md#pytest-config-global-deprecated)를 참고하세요.
- [#3974](https://github.com/pytest-dev/pytest/issues/3974): `pytest.raises`의 `message` 매개변수를 전달하면 이제 `DeprecationWarning`이 발생합니다.

  이 매개변수가 예외 메시지와 매칭된다고 생각하는 것은 흔한 실수이지만, 실제로는 `pytest.raises` 검사가 실패할 경우 사용자 정의 메시지를 제공하는 역할만 합니다. 이러한 실수를 피하기 위해, 그리고 거의 사용되지 않는다고 보이기 때문에, pytest는 당분간 대안을 제공하지 않고 이를 사용 중단합니다.

  이에 대해 우려되는 점이 있다면 [#3974](https://github.com/pytest-dev/pytest/issues/3974)에 댓글을 남겨 주세요.
- [#4435](https://github.com/pytest-dev/pytest/issues/4435): `raises(..., 'code(as_a_string)')`와 `warns(..., 'code(as_a_string)')`를 사용 중단했습니다.

  근거와 예제는 [두 번째 인수로 문자열을 사용하는 raises / warns](deprecations.md#raises-warns-exec)를 참고하세요.

### 기능

- [#3191](https://github.com/pytest-dev/pytest/issues/3191): `None`에 대해 단언을 수행하면 이제 경고가 발생합니다.

  이는 다음과 같이 작성하는 새로운 사용자가 흔히 혼란을 겪는 원인입니다:

  ```python
  assert mocked_object.assert_called_with(3, 4, 5, key="value")
  ```

  다음과 같이 작성해야 하는 경우인데 말입니다:

  ```python
  mocked_object.assert_called_with(3, 4, 5, key="value")
  ```

  mock 객체의 `assert_called_with` 메서드가 이미 단언을 실행하기 때문입니다.

  `None`을 명시적으로 검사하면 이 경고는 발생하지 않습니다. 다음과 같은 단언문은:

  ```python
  assert variable is None
  ```

  경고를 발생시키지 않습니다.
- [#3632](https://github.com/pytest-dev/pytest/issues/3632): [attrs](https://www.attrs.org/en/stable/) 또는 [`dataclasses`](../python/library/dataclasses.md#module-dataclasses "(python에서)")(Python 3.7+, [3.6으로 백포트됨](https://pypi.org/project/dataclasses))를 사용하여 생성된 객체에 대해 `AssertionError`의 동등성 비교 내부 정보를 더 풍부하게 했습니다.
- [#4278](https://github.com/pytest-dev/pytest/issues/4278): `CACHEDIR.TAG` 파일이 이제 캐시 디렉터리 안에 생성됩니다.

  이 파일은 [캐시 디렉터리 태깅 표준](https://bford.info/cachedir/spec.html)의 일부이며, 백업 또는 동기화 프로그램이 pytest의 캐시 디렉터리를 캐시 디렉터리로 식별하는 데 사용할 수 있습니다.
- [#4292](https://github.com/pytest-dev/pytest/issues/4292): `pytest.outcomes.Exit`이 `KeyboardInterrupt` 대신 `SystemExit`에서 파생됩니다. 이로써 `pdb` 종료를 더 잘 처리할 수 있습니다.
- [#4371](https://github.com/pytest-dev/pytest/issues/4371): `--verbose`를 사용하여 실행할 때 테스트 설명을 표시하도록 `--collect-only` 옵션을 업데이트했습니다.
- [#4386](https://github.com/pytest-dev/pytest/issues/4386): `ExceptionInfo` 객체 생성을 재구성하고, 불완전한 인스턴스도 `repr`/`str`을 갖도록 보장합니다.
- [#4416](https://github.com/pytest-dev/pytest/issues/4416): pdb: `pdb.set_trace`에 키워드 인수 지원을 추가했습니다.

  Python 3.7과 비슷하게 `header`를 처리하며, 다른 모든 키워드 인수는 `Pdb` 생성자로 전달합니다.

  이로써 `__import__("pdb").set_trace(skip=["foo.*"])`를 사용할 수 있습니다.
- [#4483](https://github.com/pytest-dev/pytest/issues/4483): 준비 및 정리 시간을 제외하고 테스트 호출 소요 시간을 선택적으로 보고하는 ini 매개변수 `junit_duration_report`를 추가했습니다.

  JUnit XML 명세와 pytest의 기본 동작은 테스트 소요 시간 보고에 준비 및 정리 시간을 포함하는 것입니다. `pytest.ini` 파일에 다음을 추가하면 대신 (준비와 정리를 제외한) 호출 소요 시간만 포함할 수 있습니다:

  ```ini
  [pytest]
  junit_duration_report = call
  ```
- [#4532](https://github.com/pytest-dev/pytest/issues/4532): `-ra`가 이제 오류와 실패를 요약의 첫 항목이 아니라 마지막에 표시합니다.

  이로써 테스트를 선택적으로 실행하기 위한 오류 및 실패 목록을 더 쉽게 얻을 수 있습니다.
- [#4599](https://github.com/pytest-dev/pytest/issues/4599): `pytest.importorskip`이 이제 요청한 모듈을 임포트할 수 없을 때 표시되는 `reason` 매개변수를 지원합니다.

### 버그 수정

- [#3532](https://github.com/pytest-dev/pytest/issues/3532): `-p`가 이제 `-pmyplugin`처럼 값 사이에 공백이 없는 인수를 받습니다.
- [#4327](https://github.com/pytest-dev/pytest/issues/4327): `approx`가 다시 더 일반적인 컨테이너, 더 정확히는 더 제한적인 `Sequence` 대신 `Iterable`과 `Sized`의 인스턴스와 함께 동작합니다.
- [#4397](https://github.com/pytest-dev/pytest/issues/4397): 노드 ID를 출력할 수 있도록 보장합니다.
- [#4435](https://github.com/pytest-dev/pytest/issues/4435): `raises(..., 'code(string)')`의 프레임 파일 이름을 수정했습니다.
- [#4458](https://github.com/pytest-dev/pytest/issues/4458): `--collect-only`에서 실제 테스트 ID를 표시합니다.

### 문서 개선

- [#4557](https://github.com/pytest-dev/pytest/issues/4557): 최신 pytest 버전을 지원하도록 마커 예제 문서 페이지를 업데이트했습니다.
- [#4558](https://github.com/pytest-dev/pytest/issues/4558): 캐시 적중과 실패를 올바르게 보여 주도록 캐시 문서 예제를 업데이트했습니다.
- [#4580](https://github.com/pytest-dev/pytest/issues/4580): 상세 요약 보고서 문서를 개선했습니다.

### 사소한/내부 변경 사항

- [#4447](https://github.com/pytest-dev/pytest/issues/4447): `--result-log`의 사용 중단 유형을 `PytestDeprecationWarning`으로 변경했습니다.

  다음 메이저 리비전에서 이 기능을 제거하기로 결정했습니다.

## pytest 4.0.2 (2018-12-13)

### 버그 수정

- [#4265](https://github.com/pytest-dev/pytest/issues/4265): `PYTEST_ADDOPTS` 환경 변수와 `addopts` ini 옵션의 인수를 별도로 검증합니다.
- [#4435](https://github.com/pytest-dev/pytest/issues/4435): `raises(..., 'code(string)')`의 프레임 파일 이름을 수정했습니다.
- [#4500](https://github.com/pytest-dev/pytest/issues/4500): 픽스처가 yield하고 테스트 실행 후 로그 호출이 이루어질 때 테스트가 중단되면 캡처 어트리뷰트가 `None`입니다.
- [#4538](https://github.com/pytest-dev/pytest/issues/4538): `with raises(..., match=<non-None falsey value>)`에 대해 `TypeError`를 발생시킵니다.

### 문서 개선

- [#1495](https://github.com/pytest-dev/pytest/issues/1495): doctest 픽스처의 디렉터리 트리 구조와 관련된 흔한 함정을 문서화했습니다

## pytest 4.0.1 (2018-11-23)

### 버그 수정

- [#3952](https://github.com/pytest-dev/pytest/issues/3952): 경고를 다시 “short test summary info” 앞에 표시하되, 이후의 경고는 여전히 끝에 표시합니다.
- [#4386](https://github.com/pytest-dev/pytest/issues/4386): repr/str에서 초기화되지 않은 exceptioninfo를 처리합니다.
- [#4393](https://github.com/pytest-dev/pytest/issues/4393): 기존 캐시 디렉터리에 `.gitignore`/`README.md` 파일을 생성하지 않습니다.
- [#4400](https://github.com/pytest-dev/pytest/issues/4400): 4.0.x의 옵트아웃이 올바르게 동작하도록 yield 테스트 오류에 대한 경고 처리를 재배치했습니다.
- [#4405](https://github.com/pytest-dev/pytest/issues/4405): `--pyargs`를 사용할 때의 testpaths 수집을 수정했습니다.
- [#4412](https://github.com/pytest-dev/pytest/issues/4412): `Starred`와 부작용이 관련된 단언문 재작성을 수정했습니다.
- [#4425](https://github.com/pytest-dev/pytest/issues/4425): 주어진 `--basetemp`가 상대 경로일 때 절대 경로로 해석하도록 보장합니다.

### 사소한/내부 변경 사항

- [#4315](https://github.com/pytest-dev/pytest/issues/4315): minversion 검사에서 `LooseVersion` 대신 `pkg_resources.parse_version`을 사용합니다.
- [#4440](https://github.com/pytest-dev/pytest/issues/4440): 일부 내부 pytest 경고의 스택 수준을 조정했습니다.

## pytest 4.0.0 (2018-11-13)

### 제거

- [#3737](https://github.com/pytest-dev/pytest/issues/3737): **RemovedInPytest4Warnings가 이제 기본적으로 오류입니다.**

  가능한 한 혼란을 줄이면서 사용 중단된 기능을 제거하려는 계획에 따라, `RemovedInPytest4Warnings` 타입의 모든 경고는 이제 경고 메시지 대신 오류를 발생시킵니다.

  **영향을 받는 기능은 pytest 4.1에서 실제로 제거될 예정이므로**, 기존 코드를 업데이트하는 방법은 문서의 [사용 중단과 제거](deprecations.md) 섹션을 참고하세요.

  pytest `4.0.X` 시리즈에서는 임시방편으로 `pytest.ini` 파일에 다음을 추가하여 오류를 다시 경고로 바꿀 수 있습니다:

  ```ini
  [pytest]
  filterwarnings =
      ignore::pytest.RemovedInPytest4Warning
  ```

  그러나 이는 pytest `4.1`이 릴리스되면 더 이상 동작하지 않습니다.

  특정 기능의 제거에 대해 **우려되는 점이 있다면** [#4348](https://github.com/pytest-dev/pytest/issues/4348)에 댓글을 남겨 주세요.
- [#4358](https://github.com/pytest-dev/pytest/issues/4358): 노드 ID에서 테스트 클래스 인스턴스를 나타내는 `::()` 표기를 제거했습니다.

  이전에는 테스트 인스턴스를 포함하는 노드 ID가 다음과 같이 `::()`를 사용하여 인스턴스를 나타냈습니다:

  ```python
  test_foo.py::Test::()::test_bar
  ```

  추가된 `::()`는 대부분의 사용자에게 혼란스러웠기 때문에 제거되었으며, 이제 테스트 ID는 다음과 같습니다:

  ```python
  test_foo.py::Test::test_bar
  ```

  이 기능이 명시적으로 사용되는지를 감지하는 것이 사실상 불가능했기 때문에, 사용자에게 보이는 기능이 변경될 때 보통 두는 사용 중단 기간을 이 변경에는 둘 수 없었습니다.

  추가된 `::()`는 내부적으로 일부 위치에서 이미 제거되었을 수 있으며, 이로 인해 `--deselect`([#4127](https://github.com/pytest-dev/pytest/issues/4127))처럼 이를 기대하는 위치에서 혼란이 발생했습니다.

  또한 테스트 클래스 인스턴스는 더 이상 `--collect-only`에 나열되지 않습니다.

### 기능

- [#4270](https://github.com/pytest-dev/pytest/issues/4270): `cache_dir` 옵션이 (환경에 설정되어 있으면) `$TOX_ENV_DIR`을 접두사로 사용합니다.

  이로써 기본적으로 tox 환경마다 다른 캐시를 사용합니다.

### 버그 수정

- [#3554](https://github.com/pytest-dev/pytest/issues/3554): 호출이 아직 끝나지 않았을 때의 `CallInfo.__repr__`을 수정했습니다.

## pytest 3.10.1 (2018-11-11)

### 버그 수정

- [#4287](https://github.com/pytest-dev/pytest/issues/4287): 예를 들어 pytester의 `testdir.runpytest`와 같이 디버깅 플러그인(pdb)을 중첩하여 사용하는 경우를 수정했습니다.
- [#4304](https://github.com/pytest-dev/pytest/issues/4304): 한쪽이 다른 쪽에 의존하므로, `cacheprovider`도 차단되어 있으면 `stepwise` 플러그인을 차단합니다.
- [#4306](https://github.com/pytest-dev/pytest/issues/4306): `minversion`을 점으로 구분된 문자열이 아니라 실제 버전으로 파싱합니다.
- [#4310](https://github.com/pytest-dev/pytest/issues/4310): 여러 인수가 같은 패키지와 매칭되어 중복 수집되던 문제를 수정했습니다.
- [#4321](https://github.com/pytest-dev/pytest/issues/4321): 해석된 심볼릭 링크에서의 `item.nodeid`를 수정했습니다.
- [#4325](https://github.com/pytest-dev/pytest/issues/4325): 대상이 `python_files`와 매칭되지 않는, 직접 심볼릭 링크된 파일의 수집을 수정했습니다.
- [#4329](https://github.com/pytest-dev/pytest/issues/4329): _collect_report_last_write와 관련하여 report_collect에서 발생하던 TypeError를 수정했습니다.

### 사소한/내부 변경 사항

- [#4305](https://github.com/pytest-dev/pytest/issues/4305): test_capture의 바이트/유니코드 헬퍼를 파이썬 수준 구문으로 교체했습니다.

## pytest 3.10.0 (2018-11-03)

### 기능

- [#2619](https://github.com/pytest-dev/pytest/issues/2619): `__import__("pdb").set_trace()`에서 `continue` 이후 출력 캡처를 재개합니다.

  또한 새로운 `pytest_leave_pdb` 훅을 추가하고, 기존 `pytest_enter_pdb` 훅에 `pdb`를 전달합니다.
- [#4147](https://github.com/pytest-dev/pytest/issues/4147): 첫 번째 실패에서 중지하되 다음 테스트 호출을 그 테스트부터 시작하는 `--sw`, `--stepwise`를 `--lf -x`의 대안으로 추가했습니다. 자세한 내용은 [문서](how-to/cache.md#cache-stepwise)를 참고하세요.
- [#4188](https://github.com/pytest-dev/pytest/issues/4188): 상세 모드로 실행하지 않을 때 `--color`가 색상이 있는 점을 출력하도록 했습니다. 이전에는 `--verbose`도 함께 전달된 경우에만 테스트별 출력에 색상을 적용했습니다.
- [#4225](https://github.com/pytest-dev/pytest/issues/4225): 터미널에서 조용하지 않은 모드의 수집 보고 성능을 개선했습니다.

  “collecting …” 메시지는 0.5초마다 한 번만 출력/갱신됩니다.

### 버그 수정

- [#2701](https://github.com/pytest-dev/pytest/issues/2701): 잘못된 `RemovedInPytest4Warning: usage of Session... is deprecated, please use pytest` 경고를 수정했습니다.
- [#4046](https://github.com/pytest-dev/pytest/issues/4046): 패키지 `__init__.py` 파일에 있는 테스트를 실행할 때의 문제를 수정했습니다.
- [#4260](https://github.com/pytest-dev/pytest/issues/4260): 소스의 익명 컴파일 중에 발생하는 경고를 삼킵니다.
- [#4262](https://github.com/pytest-dev/pytest/issues/4262): `tmpdir` / `tmp_path`가 생성한 오래된 디렉터리를 삭제할 때 발생하던 접근 거부 오류를 수정했습니다.
- [#611](https://github.com/pytest-dev/pytest/issues/611): 픽스처의 이름을 `request`로 지정하면 이제 경고가 발생합니다. `request` 픽스처는 내부용이며, 덮어쓰면 내부 오류로 이어지므로 덮어써서는 안 됩니다.
- [#4266](https://github.com/pytest-dev/pytest/issues/4266): 수집 중에 발생한 예외(예: Django의 LazySettings 프록시 클래스)를 처리(무시)합니다.

### 문서 개선

- [#4255](https://github.com/pytest-dev/pytest/issues/4255): 경고 필터에 전달된 모듈 이름이 정규식 이스케이프되지 않는다는 사실에 대해 누락된 문서를 추가했습니다.

### 사소한/내부 변경 사항

- [#4272](https://github.com/pytest-dev/pytest/issues/4272): 기본값이 아닌 경우 상세하지 않은 모드에서도 cachedir을 표시합니다.
- [#4277](https://github.com/pytest-dev/pytest/issues/4277): pdb: `set_trace`에서 출력 캡처에 대한 메시지를 개선했습니다.

  혼란을 피하기 위해 `-s`를 사용할 때 “IO-capturing turned off/on”을 표시하지 않습니다.
- [#4279](https://github.com/pytest-dev/pytest/issues/4279): 환경 변수의 값이 `str`이 아닐 때 `monkeypatch.setenv`가 발생시키는 경고의 메시지와 스택 수준을 개선했습니다.

## pytest 3.9.3 (2018-10-27)

### 버그 수정

- [#4174](https://github.com/pytest-dev/pytest/issues/4174): 심볼릭 링크를 통한 conftest 플러그인에서 발생하던 “ValueError: Plugin already registered”를 수정했습니다.
- [#4181](https://github.com/pytest-dev/pytest/issues/4181): 임시 폴더의 생성과 삭제 사이의 경쟁 조건을 처리합니다.
- [#4221](https://github.com/pytest-dev/pytest/issues/4221): 테스트 세션 끝의 경고 요약에 경고가 발생한 테스트가 표시되지 않던 버그를 수정했습니다.
- [#4243](https://github.com/pytest-dev/pytest/issues/4243): python2에서 경고의 `stacklevel`이 위치 인수로 전달될 때의 회귀를 수정했습니다.

### 문서 개선

- [#3851](https://github.com/pytest-dev/pytest/issues/3851): `@pytest.mark.parametrize` 문서에 `empty_parameter_set_mark` ini 옵션에 대한 참조를 추가했습니다

### 사소한/내부 변경 사항

- [#4028](https://github.com/pytest-dev/pytest/issues/4028): 아무 효과가 없는 것으로 보이므로 `sys.breakpointhook` 패치를 되돌렸습니다.
- [#4233](https://github.com/pytest-dev/pytest/issues/4233): 코드베이스에 임포트 정렬 도구(`reorder-python-imports`)를 적용했습니다.
- [#4248](https://github.com/pytest-dev/pytest/issues/4248): 불필요한 호환용 심인 six.binary_type의 사용을 제거했습니다

## pytest 3.9.2 (2018-10-22)

### 버그 수정

- [#2909](https://github.com/pytest-dev/pytest/issues/2909): 픽스처 간의 재귀적 의존성이 감지될 때의 오류 메시지를 개선했습니다.
- [#3340](https://github.com/pytest-dev/pytest/issues/3340): `pytest_sessionstart()`와 `pytest_sessionfinish()` 훅에서 로깅 메시지가 표시되지 않던 문제를 수정했습니다.
- [#3533](https://github.com/pytest-dev/pytest/issues/3533): 건너뛴 테스트에 대한 JUnit 보고서에서 이스케이프되지 않은 XML raw 객체를 수정했습니다
- [#3691](https://github.com/pytest-dev/pytest/issues/3691): Python 2: `warnings.warn`에 유니코드 문자열을 전달하는 것에 대한 경고 메시지를 안전하게 서식화합니다. 이는 `warnings.warn` 자체를 몽키 패치할 때 뜻밖의 `MemoryError` 예외를 일으킬 수 있습니다.
- [#4026](https://github.com/pytest-dev/pytest/issues/4026): 함수의 시그니처를 결정할 수 없을 때의 오류 메시지를 개선했습니다.
- [#4177](https://github.com/pytest-dev/pytest/issues/4177): `setup.cfg`의 `py_modules`를 지원하기 위해 `setuptools>=40.0`으로 고정했습니다
- [#4179](https://github.com/pytest-dev/pytest/issues/4179): 현재 테스트 실행에 심볼릭 링크를 만드는 tmpdir 동작을 복원했습니다.
- [#4192](https://github.com/pytest-dev/pytest/issues/4192): python2에서 `recwarn`을 사용할 때 `warnings.warn`이 보고하는 파일 이름을 수정했습니다.

## pytest 3.9.1 (2018-10-16)

### 기능

- [#4159](https://github.com/pytest-dev/pytest/issues/4159): 테스트 클래스를 포함하는 테스트 스위트에서, 서브클래싱된 모듈에 대한 정보가 이제 더 높은 상세 수준(최소 “-vv”)이 지정된 경우에만 출력됩니다.

## pytest 3.9.0 (2018-10-15 - 릴리스 자동화 버그로 인해 배포되지 않음)

### 사용 중단

- [#3616](https://github.com/pytest-dev/pytest/issues/3616): 다음 접근은 수년간 사용 중단된 것으로 문서화되어 있었지만, 이제 실제로 사용 중단 경고를 발생시킵니다.

  - `Node` 인스턴스를 통한 `Module`, `Function`, `Class`, `Instance`, `File`, `Item` 접근. 이제 사용자에게 다음 경고가 표시됩니다:

    ```python
    usage of Function.Module is deprecated, please use pytest.Module instead
    ```

    사용자는 그냥 `import pytest`를 하고 `pytest` 모듈을 사용해 이 객체들에 접근해야 합니다.
  - `request.cached_setup`. 이는 픽스처에서 사용할 수 있는 준비/정리 메커니즘의 전신이었습니다. [문서의 funcarg 비교 섹션](https://docs.pytest.org/en/stable/funcarg_compare.html)을 참고할 수 있습니다.
  - `Collector` 서브클래스에서 수집되는 노드의 타입을 사용자 정의하는 방법으로 `"Class"`라는 이름의 객체를 사용하는 것이 사용 중단되었습니다. 대신 `pytest_collect_make_item`을 사용하여 수집 중에 노드 타입을 사용자 정의해야 합니다.

    이 문제는 새로운 수집 유형을 만드는 고급 플러그인에만 영향을 주므로, 이 경고 메시지가 보이면 작성자가 코드를 바꿀 수 있도록 연락해 주세요.
  - 아래 메시지를 생성하는 경고가 `RemovedInPytest4Warning`으로 변경되었습니다:

    ```python
    getfuncargvalue is deprecated, use getfixturevalue
    ```
- [#3988](https://github.com/pytest-dev/pytest/issues/3988): 이미 오래전부터 사용 중단된 pytest.ensuretemp에 사용 중단 경고를 추가했습니다.

### 기능

- [#2293](https://github.com/pytest-dev/pytest/issues/2293): 주의를 흩뜨리고 번잡할 수 있는 내부 세부 정보를 숨겨 사용법 오류 메시지를 개선했습니다.

  이로 인한 부작용으로, 이전에 일반적인 오류(예: 등록되지 않은 마크에 대한 `ValueError`)를 발생시키던 일부 오류 상황이 이제 `Failed` 예외를 발생시킵니다.
- [#3332](https://github.com/pytest-dev/pytest/issues/3332): `conftest.py` 파일을 임포트할 수 없을 때 표시되는 오류를 개선했습니다.

  이를 구현하기 위해 Python 3에서 연쇄 트레이스백을 표시하거나 숨기는 새로운 `chain` 매개변수가 `ExceptionInfo.getrepr`에 추가되었습니다(기본값은 `True`).
- [#3849](https://github.com/pytest-dev/pytest/issues/3849): parametrize가 빈 집합을 수집할 때 예외를 발생시키는 `empty_parameter_set_mark=fail_at_collect` ini 옵션을 추가했습니다.
- [#3964](https://github.com/pytest-dev/pytest/issues/3964): 라이브 로깅이 활성화되어 있거나 파일에 로깅할 때 수집 단계에서 생성된 로그 메시지가 표시됩니다.
- [#3985](https://github.com/pytest-dev/pytest/issues/3985): Path 객체를 제공하는 픽스처로 `tmp_path`를 도입했습니다. 또한 다른 모든 픽스처나 테스트에서 임의의 임시 디렉터리를 생성하는 세션 스코프 픽스처로 `tmp_path_factory`를 도입했습니다.
- [#4013](https://github.com/pytest-dev/pytest/issues/4013): 경고 필터를 직접 사용자 정의하더라도 이제 사용 중단 경고가 표시됩니다. 이전 버전에서는 사용자 정의가 있으면 pytest의 필터를 재정의하여 사용 중단 경고가 기본적으로 숨겨지는 상태로 돌아갔습니다.
- [#4073](https://github.com/pytest-dev/pytest/issues/4073): `Testdir.runpytest_subprocess()`와 `Testdir.run()`에 타임아웃을 지정할 수 있도록 했습니다.
- [#4098](https://github.com/pytest-dev/pytest/issues/4098): 특정 반환 코드로 pytest를 종료할 수 있도록 pytest.exit()에 returncode 인수를 추가했습니다.
- [#4102](https://github.com/pytest-dev/pytest/issues/4102): `match='...'` 키워드 인수를 지원하도록 `pytest.warns`를 사용하여 `pytest.deprecated_call`을 다시 구현했습니다.

  이로 인한 부작용으로, `pytest.deprecated_call`은 이제 `AssertionError` 대신 `pytest.fail.Exception`을 발생시킵니다.
- [#4149](https://github.com/pytest-dev/pytest/issues/4149): setuptools>=30.3을 요구하고 메타데이터 대부분을 `setup.cfg`로 옮겼습니다.

### 버그 수정

- [#2535](https://github.com/pytest-dev/pytest/issues/2535): `unittest.TestCase` 서브클래스의 테스트 함수가 매개변수화된 픽스처를 사용할 때의 오류 메시지를 개선했습니다.
- [#3057](https://github.com/pytest-dev/pytest/issues/3057): `request.fixturenames`가 이제 `request.getfixturevalue()`로 생성된 픽스처의 이름을 올바르게 반환합니다.
- [#3946](https://github.com/pytest-dev/pytest/issues/3946): 명령줄 옵션 `-W`로 전달된 경고 필터가 이제 `ini` 설정 파일에 정의된 필터보다 우선합니다.
- [#4066](https://github.com/pytest-dev/pytest/issues/4066): `textwrap.dedent`를 직접 사용하여 소스 재들여쓰기를 수정했습니다.
- [#4102](https://github.com/pytest-dev/pytest/issues/4102): `pytest.warn`이 Python 2에서 이전에 발생한 적이 있는 경고도 캡처합니다. 이전에는 이러한 경고가 전혀 발생하지 않았습니다.
- [#4108](https://github.com/pytest-dev/pytest/issues/4108): 인수의 심볼릭 링크를 해석합니다.

  이로써 `tests`가 `project/app/tests`에 대한 심볼릭 링크인 경우의 `pytest tests/test_foo.py::test_bar` 실행이 수정됩니다. 이전에는 이때 픽스처를 찾는 데 `project/app/conftest.py`가 무시되었습니다.
- [#4132](https://github.com/pytest-dev/pytest/issues/4132): `--pdb`를 사용할 때 내부 오류가 중복 출력되던 문제를 수정했습니다.
- [#4135](https://github.com/pytest-dev/pytest/issues/4135): pathlib 기반의 tmpdir 정리가 이제 폴더 안의 심볼릭 링크를 올바르게 처리합니다.
- [#4152](https://github.com/pytest-dev/pytest/issues/4152): `SyntaxWarning`이 발생하면 파일 이름을 표시합니다.

### 문서 개선

- [#3713](https://github.com/pytest-dev/pytest/issues/3713): 픽스처 함수와 함께 사용할 수 없음을 명확히 하도록 usefixtures 문서를 업데이트했습니다.
- [#4058](https://github.com/pytest-dev/pytest/issues/4058): 픽스처가 정의된 스코프 안에서 두 번 호출될 수 있음을 명시하도록 픽스처 문서를 업데이트했습니다.
- [#4064](https://github.com/pytest-dev/pytest/issues/4064): unittest.rst에 따르면 setUpModule과 tearDownModule이 구현되어 있지 않다고 되어 있었지만, 실제로는 구현되어 있음이 밝혀졌습니다. 그래서 unittest 문서를 업데이트했습니다.
- [#4151](https://github.com/pytest-dev/pytest/issues/4151): CONTRIBUTING.rst 가이드에 tempir 테스트 예제를 추가했습니다

### 사소한/내부 변경 사항

- [#2293](https://github.com/pytest-dev/pytest/issues/2293): 내부 `MarkerError` 예외가 제거되었습니다.
- [#3988](https://github.com/pytest-dev/pytest/issues/3988): tmpdir의 구현을 pathlib로 이식했습니다.
- [#4063](https://github.com/pytest-dev/pytest/issues/4063): 명령줄에 `-vv`를 전달하지 않으면 `--duration` 출력에서 0.00초 항목을 제외합니다.
- [#4093](https://github.com/pytest-dev/pytest/issues/4093): 내부 테스트의 문자열 리터럴 서식을 수정했습니다.

## pytest 3.8.2 (2018-10-02)

### 사용 중단과 제거

- [#4036](https://github.com/pytest-dev/pytest/issues/4036): `pytest_warning_captured` 훅의 `item` 매개변수가 이제 사용 중단된 것으로 문서화되었습니다. 이 매개변수가 `pytest-xdist`와 호환되지 않는다는 것을 `3.8` 릴리스 이후에야 알게 되었습니다.

  버그 수정 릴리스에서는 기능을 사용 중단하지 않는 것이 정책이지만, 이 경우에는 테스트 스위트를 깨뜨릴 수 있는 경고를 발생시키지 않고 사용 중단된 것으로 문서화하기만 하므로 타당하다고 생각합니다. 이를 통해 훅 구현자가 이 매개변수를 전혀 사용하지 말아야 한다는 사실을 알리게 됩니다.

  향후 릴리스에서 `item`은 항상 `None`이 되며, 훅 구현이 이를 사용하면 정식 경고가 발생합니다.

### 버그 수정

- [#3539](https://github.com/pytest-dev/pytest/issues/3539): 단언문이 재작성된 모듈의 리로드를 수정했습니다.
- [#4034](https://github.com/pytest-dev/pytest/issues/4034): `TestReport` 객체의 `.user_properties` 어트리뷰트는 (이름, 값) 튜플의 리스트이지만, 때때로 튜플의 튜플로 생성될 수 있었습니다. 이제 항상 리스트입니다.
- [#4039](https://github.com/pytest-dev/pytest/issues/4039): `--pyargs`를 사용할 때 최상위가 아닌 디렉터리에서 `pytest_plugins`를 사용하는 것에 대해 더 이상 경고를 발생시키지 않습니다. 현재의 `--pyargs` 메커니즘은 신뢰할 수 없으며 거짓 음성을 낼 수 있기 때문입니다.
- [#4040](https://github.com/pytest-dev/pytest/issues/4040): `-rP` 옵션을 사용할 때 통과한 테스트의 빈 보고를 제외합니다.
- [#4051](https://github.com/pytest-dev/pytest/issues/4051): `-m` 옵션에 유효하지 않은 Python 표현식이 전달될 때의 오류 메시지를 개선했습니다.
- [#4056](https://github.com/pytest-dev/pytest/issues/4056): Python 2에서 환경 변수 이름이 `str`이 아니면 `MonkeyPatch.setenv`와 `MonkeyPatch.delenv`가 경고를 발생시킵니다.

  Python 2에서 `os.environ`에 `unicode` 키를 추가하면 `subprocess`(및 다른 모듈일 수도 있음)에서 문제가 발생하며, 이는 특히 `from __future__ import unicode_literals`와 함께 사용할 때 겪기 쉬운 미묘한 버그입니다.

### 문서 개선

- [#3928](https://github.com/pytest-dev/pytest/issues/3928): 픽스처 스코프에 사용할 수 있는 값을 문서에 추가했습니다.

## pytest 3.8.1 (2018-09-22)

### 버그 수정

- [#3286](https://github.com/pytest-dev/pytest/issues/3286): 이제 Git이 `.pytest_cache` 디렉터리를 자동으로 무시합니다. 다른 SCM에 대한 해결책을 기여하고 싶은 사용자는 이 이슈를 참고하거나 댓글을 남겨 주세요.
- [#3749](https://github.com/pytest-dev/pytest/issues/3749): 패키지 안의 테스트를 수집하는 동안 발생하던 다음 오류를 수정했습니다:

  ```python
  TypeError: object of type 'Package' has no len()
  ```
- [#3941](https://github.com/pytest-dev/pytest/issues/3941): 간접 매개변수화가 매개변수화 스코프를 결정할 때, 매개변수화되는 픽스처의 스코프뿐만 아니라 테스트 함수가 사용하는 모든 픽스처의 스코프를 고려하던 버그를 수정했습니다.
- [#3973](https://github.com/pytest-dev/pytest/issues/3973): 테스트가 현재 작업 디렉터리를 변경하고 나서 복원하지 않으면 발생하던 단언문 재작성기의 크래시를 수정했습니다.
- [#3998](https://github.com/pytest-dev/pytest/issues/3998): `--pdb`로 디버거에 진입할 때 일부 caplog 프로퍼티(예: `record_tuples`)를 사용할 수 없던 문제를 수정했습니다.
- [#3999](https://github.com/pytest-dev/pytest/issues/3999): python2.x에서 비 ascii 텍스트도 포함하는 단언문에서 클래스가 비 ascii 바이너리 `__repr__`을 반환할 때 발생하던 `UnicodeDecodeError`를 수정했습니다.

### 문서 개선

- [#3996](https://github.com/pytest-dev/pytest/issues/3996): 새로운 [사용 중단과 제거](deprecations.md) 페이지는 현재 사용 중단된 모든 기능과 그 근거, 그리고 코드를 업데이트하기 위한 대안을 보여 줍니다. 또한 아주 오래된 pytest 버전을 사용하는 사람들의 업그레이드를 돕기 위해 과거 메이저 릴리스에서 pytest에서 제거된 기능도 나열합니다.

### 사소한/내부 변경 사항

- [#3955](https://github.com/pytest-dev/pytest/issues/3955): 변경 이력 파일 이름에 대한 pre-commit 감지를 개선했습니다
- [#3975](https://github.com/pytest-dev/pytest/issues/3975): im_func는 python2 전용이므로 이와 관련된 레거시 코드를 제거했습니다

## pytest 3.8.0 (2018-09-05)

### 사용 중단과 제거

- [#2452](https://github.com/pytest-dev/pytest/issues/2452): `Config.warn`과 `Node.warn`이 사용 중단되었습니다. 근거와 예제는 [Config.warn과 Node.warn](deprecations.md#config-warn-and-node-warn-deprecated)를 참고하세요.
- [#3936](https://github.com/pytest-dev/pytest/issues/3936): `@pytest.mark.filterwarnings`의 두 번째 매개변수가 더 이상 정규식 이스케이프되지 않아, 실제로 정규 표현식을 사용하여 경고 메시지를 검사할 수 있습니다.

  **참고**: match 문자열을 정규식 이스케이프한 것은 구현상의 실수였으며, 이전 동작에 의존하는 테스트 스위트가 깨질 수 있습니다.

### 기능

- [#2452](https://github.com/pytest-dev/pytest/issues/2452): 내부 pytest 경고가 이제 표준 `warnings` 모듈을 사용하여 발생하므로, 표준 경고 필터를 사용하여 이러한 경고를 관리할 수 있습니다. 이로써 `PytestWarning`, `PytestDeprecationWarning`, `RemovedInPytest4Warning` 경고 타입이 공개 API의 일부로 도입되었습니다.

  자세한 내용은 [문서](how-to/capture-warnings.md#internal-warnings)를 참고하세요.
- [#2908](https://github.com/pytest-dev/pytest/issues/2908): 다른 경고 필터가 설정되어 있지 않으면 이제 `DeprecationWarning`과 `PendingDeprecationWarning`이 기본적으로 표시됩니다. 이로써 pytest가 [**PEP 506#recommended-filter-settings-for-test-runners**](https://peps.python.org/pep-0506/#recommended-filter-settings-for-test-runners)를 더 잘 준수합니다. 자세한 내용은 [문서](how-to/capture-warnings.md#deprecation-warnings)를 참고하세요.
- [#3251](https://github.com/pytest-dev/pytest/issues/3251): 이제 테스트 수집 중에 경고가 캡처되어 표시됩니다.
- [#3784](https://github.com/pytest-dev/pytest/issues/3784): `PYTEST_DISABLE_PLUGIN_AUTOLOAD` 환경 변수를 설정하면 플러그인 자동 로드가 비활성화됩니다.
- [#3829](https://github.com/pytest-dev/pytest/issues/3829): 진행 상황을 백분율 대신 개수로 표시할 수 있도록 `console_output_style`에 `count` 옵션을 추가했습니다.
- [#3837](https://github.com/pytest-dev/pytest/issues/3837): `pytester.RunResult.assert_outcomes` 시그니처에 ‘xfailed’ 및 ‘xpassed’ 결과 지원을 추가했습니다.

### 버그 수정

- [#3911](https://github.com/pytest-dev/pytest/issues/3911): 터미널 writer가 이제 진행 상황을 출력할 때 유니코드 문자 너비를 고려합니다.
- [#3913](https://github.com/pytest-dev/pytest/issues/3913): 알 수 없는 인수로 호출하면 이제 Pytest가 올바른 종료 코드(EXIT_USAGEERROR, 4)를 반환합니다.
- [#3918](https://github.com/pytest-dev/pytest/issues/3918): 단언문 재작성의 성능을 개선했습니다.

### 문서 개선

- [#3566](https://github.com/pytest-dev/pytest/issues/3566): 추가적인 테스트 요약 정보를 표시하는 데 사용되는 -r 플래그의 사용법에 대한 짧은 설명을 usage.rst에 추가했습니다.
- [#3907](https://github.com/pytest-dev/pytest/issues/3907): `xfail`에 전달되는 예외 컬렉션의 타입을 바로잡았습니다. `raises` 인수는 `list` 대신 `tuple`을 받습니다.

### 사소한/내부 변경 사항

- [#3853](https://github.com/pytest-dev/pytest/issues/3853): 실패한 테스트가 없을 때 `--failed-first` 및 `--last-failed`에서 출력되던 `"run all (no recorded failures)"` 메시지를 제거했습니다.

## pytest 3.7.4 (2018-08-29)

### 버그 수정

- [#3506](https://github.com/pytest-dev/pytest/issues/3506): `.pyc` 파일을 쓸 때 발생할 수 있던 무한 재귀를 수정했습니다.
- [#3853](https://github.com/pytest-dev/pytest/issues/3853): 캐시 플러그인이 이제 `--last-failed` 및 `--failed-first` 플래그를 사용할 때 `-q` 플래그를 따릅니다.
- [#3883](https://github.com/pytest-dev/pytest/issues/3883): `console_output_style=classic`을 사용할 때의 잘못된 콘솔 출력을 수정했습니다.
- [#3888](https://github.com/pytest-dev/pytest/issues/3888): doctest에서 `capturemanager` 플러그인을 사용하는 macOS 전용 코드를 수정했습니다.

### 문서 개선

- [#3902](https://github.com/pytest-dev/pytest/issues/3902): pytest.org 링크를 수정했습니다

## pytest 3.7.3 (2018-08-26)

### 버그 수정

- [#3033](https://github.com/pytest-dev/pytest/issues/3033): 정리 단계의 픽스처가 다시 `capsys`와 `capfd`를 사용하여 테스트 중에 캡처된 출력을 검사할 수 있습니다.
- [#3773](https://github.com/pytest-dev/pytest/issues/3773): `python_files` 설정 옵션과 매칭되는 `__init__.py` 파일에서 테스트를 수집하는 문제를 수정했습니다.
- [#3796](https://github.com/pytest-dev/pytest/issues/3796): 연속된 하위 패키지의 픽스처 정리가 외부 패키지의 끝에서 한 번만 실행되던 문제를 수정했습니다.
- [#3816](https://github.com/pytest-dev/pytest/issues/3816): `--show-capture=no` 옵션을 사용해도 픽스처 정리 중에 출력된 로그가 여전히 표시되던 버그를 수정했습니다.
- [#3819](https://github.com/pytest-dev/pytest/issues/3819): 실시간 cli 로깅이 활성화되어 있을 때 `stdout/stderr`이 캡처되지 않던 문제를 수정했습니다.
- [#3843](https://github.com/pytest-dev/pytest/issues/3843): `--doctest-modules`와 함께 `test.py::test` 구문을 사용하여 명령줄에 테스트 함수를 직접 지정할 때 발생하던 수집 오류를 수정했습니다.
- [#3848](https://github.com/pytest-dev/pytest/issues/3848): Python 2에서 `testdir.runpytest`에 유니코드 인수를 전달할 수 없던 버그를 수정했습니다.
- [#3854](https://github.com/pytest-dev/pytest/issues/3854): 파일 이름이 대문자로 시작할 때 패키지 안의 테스트가 두 번 수집되던 문제를 수정했습니다.

### 문서 개선

- [#3824](https://github.com/pytest-dev/pytest/issues/3824): `python_files`에서 여러 glob 패턴 매칭에 대한 예제를 추가했습니다.
- [#3833](https://github.com/pytest-dev/pytest/issues/3833): `pytester.Testdir`에 대한 누락된 문서를 추가했습니다.
- [#3870](https://github.com/pytest-dev/pytest/issues/3870): setuptools 통합에 대한 문서를 바로잡았습니다.

### 사소한/내부 변경 사항

- [#3826](https://github.com/pytest-dev/pytest/issues/3826): 잘못된 타입 어노테이션을 타입 주석으로 교체했습니다.
- [#3845](https://github.com/pytest-dev/pytest/issues/3845): 이미 수정된 이슈 [#568](https://github.com/pytest-dev/pytest/issues/568)에 대한 참조를 문서에서 제거했습니다.

## pytest 3.7.2 (2018-08-16)

### 버그 수정

- [#3671](https://github.com/pytest-dev/pytest/issues/3671): `filterwarnings`가 내장 마크로 등록되지 않던 문제를 수정했습니다.
- [#3768](https://github.com/pytest-dev/pytest/issues/3768), [#3789](https://github.com/pytest-dev/pytest/issues/3789): 일반 디렉터리와 섞여 있는 패키지에서의 테스트 수집을 수정했습니다.
- [#3771](https://github.com/pytest-dev/pytest/issues/3771): `pytest_ignore_collect` 훅이 `None` 대신 `False`를 반환하면 수집 중에 무한 재귀가 발생하던 문제를 수정했습니다.
- [#3774](https://github.com/pytest-dev/pytest/issues/3774): 데코레이터가 적용된 픽스처(예: `@mock.patch`)가 기능을 잃던 버그를 수정했습니다.
- [#3775](https://github.com/pytest-dev/pytest/issues/3775): `pytest_` 접두사가 붙은 모듈이나 다른 객체를 임포트하면 `PluginValidationError`가 발생하던 버그를 수정했습니다.
- [#3788](https://github.com/pytest-dev/pytest/issues/3788): `__init__` 중에 예외를 발생시키는 `TestCase` 서브클래스를 정리할 때 발생하던 `AttributeError`를 수정했습니다.
- [#3804](https://github.com/pytest-dev/pytest/issues/3804): `__cause__` 순환이 있는 예외의 트레이스백 보고를 수정했습니다.

### 문서 개선

- [#3746](https://github.com/pytest-dev/pytest/issues/3746): 실수로 숨겨져 있던 `metafunc.config`에 대한 문서를 추가했습니다.

## pytest 3.7.1 (2018-08-02)

### 버그 수정

- [#3473](https://github.com/pytest-dev/pytest/issues/3473): `approx()`에 이해할 수 없는 타입(예: 문자열, 중첩된 딕셔너리 등)의 기대값이 주어지면 즉시 예외를 발생시킵니다.
- [#3712](https://github.com/pytest-dev/pytest/issues/3712): `approx()`에 `repr()`을 호출할 때 numpy 배열의 차원을 올바르게 표현합니다.
- [#3742](https://github.com/pytest-dev/pytest/issues/3742): 수집 중에 `object has no attribute '_collectfile'` 오류를 일으키던 서드파티 플러그인과의 비호환성을 수정했습니다.
- [#3745](https://github.com/pytest-dev/pytest/issues/3745): `cache_dir`이 `rootdir`을 기준으로 한 상대 경로가 아니면 실패하는 대신 절대 경로를 표시합니다.
- [#3747](https://github.com/pytest-dev/pytest/issues/3747): 플러그인과, 픽스처 함수가 직접 호출될 때 경고를 발생시키는 코드 사이의 호환성 문제를 수정했습니다.
- [#3748](https://github.com/pytest-dev/pytest/issues/3748): `numpy<1.13`의 배열을 사용할 때 `pytest.approx`에서 발생하던 무한 재귀를 수정했습니다.
- [#3757](https://github.com/pytest-dev/pytest/issues/3757): `__fspath__` 지원이 필요하므로 pathlib2를 `>=2.2.0`으로 고정합니다.
- [#3763](https://github.com/pytest-dev/pytest/issues/3763): python 3에서 단언 메시지가 `bytes`일 때 발생하던 `TypeError`를 수정했습니다.

## pytest 3.7.0 (2018-07-30)

### 사용 중단과 제거

- [#2639](https://github.com/pytest-dev/pytest/issues/2639): `pytest_namespace`가 [사용 중단](deprecations.md#pytest-namespace-deprecated)되었습니다.
- [#3661](https://github.com/pytest-dev/pytest/issues/3661): 테스트 함수에서 픽스처를 요청하지 않고 픽스처 함수를 직접 호출하면 이제 `RemovedInPytest4Warning`이 발생합니다. [근거와 예제는 문서를 참고하세요](deprecations.md#calling-fixtures-directly-deprecated).

### 기능

- [#2283](https://github.com/pytest-dev/pytest/issues/2283): 새로운 `package` 픽스처 스코프: *패키지*의 마지막 테스트가 끝나면 픽스처가 종료됩니다. 이 기능은 **실험적**인 것으로 간주되므로 신중하게 사용하세요.
- [#3576](https://github.com/pytest-dev/pytest/issues/3576): `Node.add_marker`가 이제 마크가 마지막(기본값)에 올지 처음에 올지를 결정하는 `append=True/False` 매개변수를 지원합니다.
- [#3579](https://github.com/pytest-dev/pytest/issues/3579): `caplog` 픽스처에 이제 `messages` 프로퍼티가 있어, 포매터/핸들러가 제공하는 추가 데이터 없이 형식이 보간된 로그 메시지에 편리하게 접근할 수 있습니다.
- [#3610](https://github.com/pytest-dev/pytest/issues/3610): 테스트 시작 시 디버거에 진입하는 새로운 `--trace` 옵션입니다.
- [#3623](https://github.com/pytest-dev/pytest/issues/3623): 프로젝트의 예제에 대해 인수 테스트를 수행하기 위한 헬퍼로 `pytester.copy_example`을 도입했습니다.

### 버그 수정

- [#2220](https://github.com/pytest-dev/pytest/issues/2220): 직접 매개변수(예: 매개변수화)로 재정의된 픽스처가 테스트에서 사용되지 않더라도 인스턴스화되던 버그를 수정했습니다.
- [#3695](https://github.com/pytest-dev/pytest/issues/3695): `ApproxNumpy` 초기화 인수가 뒤섞이던 문제를 수정했습니다. `abs`와 `rel` 허용 오차가 뒤바뀌어 이상한 비교 결과가 나왔습니다. `np.array`에 대한 `abs`와 `rel` 허용 오차를 확인하는 테스트와, `np.array()`에서 `nan`을 기대하는 테스트를 추가했습니다
- [#980](https://github.com/pytest-dev/pytest/issues/980): 상세 모드에서 지역 변수 출력이 잘리던 문제를 수정했습니다.

### 문서 개선

- [#3295](https://github.com/pytest-dev/pytest/issues/3295): 제시된 예제에 빠져 있던 `--last-failed` 인수를 추가하여 `--last-failed-no-failures`의 사용법 문서를 바로잡았습니다. 기존 예제는 오해를 불러일으키며 빠진 인수가 필요 없다고 생각하게 만들기 때문입니다.

### 사소한/내부 변경 사항

- [#3519](https://github.com/pytest-dev/pytest/issues/3519): 디렉터리가 존재하는 이유를 명확히 하기 위해 이제 `.pytest_cache`에 `README.md` 파일이 생성됩니다.

## pytest 3.6.4 (2018-07-28)

### 버그 수정

- `sys.path`가 `site-packages`에 설치된 패키지로 오염되지 않도록 `-mpytest`를 사용하여 pytest를 호출합니다. ([#742](https://github.com/pytest-dev/pytest/issues/742))

### 문서 개선

- 혼동을 피하기 위해 픽스처 문서에서 `smtp` 대신 `smtp_connection`을 사용합니다. ([#3592](https://github.com/pytest-dev/pytest/issues/3592))

### 사소한/내부 변경 사항

- 더 이상 필요 없는 `__future__` 임포트를 제거했습니다. ([#2319](https://github.com/pytest-dev/pytest/issues/2319))
- pytest를 공식적으로 인용하는 방법에 대한 정보를 제공하는 CITATION을 추가했습니다. ([#3402](https://github.com/pytest-dev/pytest/issues/3402))
- 잘못된 타입 어노테이션을 타입 주석으로 교체했습니다. ([#3635](https://github.com/pytest-dev/pytest/issues/3635))
- `pluggy`를 `<0.8`로 고정했습니다. ([#3727](https://github.com/pytest-dev/pytest/issues/3727))

## pytest 3.6.3 (2018-07-04)

### 버그 수정

- 단언문이 재작성된 패키지 모듈에서 명시적 상대 임포트가 일으키던 `ImportWarning`을 수정했습니다. ([#3061](https://github.com/pytest-dev/pytest/issues/3061))
- 0차원 numpy 배열을 다룰 때 `pytest.approx`에서 발생하던 오류를 수정했습니다. ([#3593](https://github.com/pytest-dev/pytest/issues/3593))
- `get_marker` API를 사용할 때 더 이상 `ValueError`를 발생시키지 않습니다. ([#3605](https://github.com/pytest-dev/pytest/issues/3605))
- 비 ascii 문자가 포함된 로그 메시지가 출력 로그 파일에 나타나지 않던 문제를 수정했습니다. ([#3630](https://github.com/pytest-dev/pytest/issues/3630))
- 레거시 마크를 함수에 저장할 수 없을 때 더 이상 `AttributeError`를 발생시키지 않습니다. ([#3631](https://github.com/pytest-dev/pytest/issues/3631))

### 문서 개선

- `@pytest.mark.skipif` 예제 위의 설명이 이제 코드와 더 잘 일치합니다. ([#3611](https://github.com/pytest-dev/pytest/issues/3611))

### 사소한/내부 변경 사항

- 내부 리팩터링: 사용되지 않는 `CallSpec2tox ._globalid_args` 어트리뷰트와 `CallSpec2.copy()`의 `metafunc` 매개변수를 제거했습니다. ([#3598](https://github.com/pytest-dev/pytest/issues/3598))
- Python 2에서 `reduce` 사용에 대한 경고를 억제했습니다 ([#3609](https://github.com/pytest-dev/pytest/issues/3609))
- `attr.ib`의 사용 중단된 `convert` 매개변수 사용을 수정했습니다. ([#3653](https://github.com/pytest-dev/pytest/issues/3653))

## pytest 3.6.2 (2018-06-20)

### 버그 수정

- `MarkDecorator`의 마크 객체를 추출하여 `Node.add_marker`의 회귀를 수정했습니다. ([#3555](https://github.com/pytest-dev/pytest/issues/3555))
- `location`이 없는 경고가 `None`으로 보고되었습니다. 이제 `<undetermined location>`으로 보고하도록 바로잡았습니다. ([#3563](https://github.com/pytest-dev/pytest/issues/3563))
- 이전 스코프의 종료자가 예외를 발생시켜도 스택의 종료자를 계속 호출합니다. ([#3569](https://github.com/pytest-dev/pytest/issues/3569))
- doctest의 `print` 문에서 발생하던 인코딩 오류를 수정했습니다 ([#3583](https://github.com/pytest-dev/pytest/issues/3583))

### 문서 개선

- `--strict` 플래그에 대한 문서를 추가했습니다. ([#3549](https://github.com/pytest-dev/pytest/issues/3549))

### 사소한/내부 변경 사항

- fixture.rst 문서의 오래된 인용 스타일을 괄호로 업데이트했습니다. ([#3525](https://github.com/pytest-dev/pytest/issues/3525))
- `KeyboardInterrupt`에서 `--fulltrace`에 대한 힌트의 표시를 개선했습니다. ([#3545](https://github.com/pytest-dev/pytest/issues/3545))
- pytest의 테스트 스위트는 더 이상 `python setup.py test`로 실행할 수 없습니다. 대신 `pytest` 또는 `tox`를 직접 호출하세요. ([#3552](https://github.com/pytest-dev/pytest/issues/3552))
- 문서의 오타를 수정했습니다 ([#3567](https://github.com/pytest-dev/pytest/issues/3567))

## pytest 3.6.1 (2018-06-05)

### 버그 수정

- 테스트가 xfail로 표시되었을 때 junitxml이 stdout과 stderr을 두 번 기록하던 버그를 수정했습니다. ([#3491](https://github.com/pytest-dev/pytest/issues/3491))
- `FixtureInfo`를 올바르게 인스턴스화하여 unittest 테스트에 적용된 `usefixtures` 마크를 수정했습니다. ([#3498](https://github.com/pytest-dev/pytest/issues/3498))
- `file` 객체를 몽키 패치하는 라이브러리와 단언문 재작성기의 호환성을 수정했습니다. ([#3503](https://github.com/pytest-dev/pytest/issues/3503))

### 문서 개선

- 픽스처를 팩토리로 사용하는 방법에 대한 섹션을 픽스처 문서에 추가했습니다. ([#3461](https://github.com/pytest-dev/pytest/issues/3461))

### 사소한/내부 변경 사항

- travis/appveyor의 빌드 시간을 줄이기 위해 pip/pre-commit의 캐시를 활성화했습니다. ([#3502](https://github.com/pytest-dev/pytest/issues/3502))
- 이미 좋은 관행으로 제안해 온 대로 pytest를 src/ 레이아웃으로 전환했습니다. 이제 우리도 이를 구현합니다. ([#3513](https://github.com/pytest-dev/pytest/issues/3513))
- AST의 독스트링 처리가 되돌려진 3.7.0b5를 지원하도록 테스트의 if를 수정했습니다. ([#3530](https://github.com/pytest-dev/pytest/issues/3530))
- 일부 python2.5 호환 코드를 제거했습니다. ([#3529](https://github.com/pytest-dev/pytest/issues/3529))

## pytest 3.6.0 (2018-05-23)

### 기능

- `pytest.mark` 구현의 내부를 노드별로 올바르게 처리하도록 개편하여, 이전 설계로 인한 여러 오래된 버그를 수정했습니다. 이로써 새로운 `Node.iter_markers(name)` 및 `Node.get_closest_marker(name)` API가 도입되었습니다. 사용자는 [문서에서 개편 이유](https://docs.pytest.org/en/stable/historical-notes.html#marker-revamp)를 읽어 보거나, [새 API를 사용하도록 기존 코드를 업데이트하는 방법](https://docs.pytest.org/en/stable/historical-notes.html#update-marker-code)에 대한 세부 사항으로 바로 넘어갈 것을 **강력히 권장**합니다. ([#3317](https://github.com/pytest-dev/pytest/issues/3317))
- 이제 같은 함수에 `@pytest.fixture`를 두 번 이상 적용하면 `ValueError`가 발생합니다. 이 잘못된 동작은 뜻밖의 문제를 일으켰으며, 어떤 테스트 스위트에서 동작하고 있었다면 대개 우연이었습니다. ([#2334](https://github.com/pytest-dev/pytest/issues/2334))
- Python 3.7의 내장 `breakpoint()` 메서드를 지원합니다. 자세한 내용은 [내장 breakpoint 함수 사용](how-to/failures.md#breakpoint-builtin)을 참고하세요. ([#3180](https://github.com/pytest-dev/pytest/issues/3180))
- `monkeypatch`가 이제 `with` 블록 안에서 수행된 모든 패치를 되돌리는 컨텍스트 관리자 역할을 하는 `context()` 함수를 지원합니다. ([#3290](https://github.com/pytest-dev/pytest/issues/3290))
- `--pdb` 옵션을 사용하면 이제 KeyboardInterrupt가 테스트 세션을 중지하는 대신 디버거에 진입하게 합니다. python 2.7에서는 CTRL+C를 다시 누르면 디버거가 종료됩니다. python 3.2 이상에서는 CTRL+D를 사용하세요. ([#3299](https://github.com/pytest-dev/pytest/issues/3299))
- `log-level` 매개변수의 숫자 값이 루트 로거 수준의 숫자 값보다 클 때 pytest가 더 이상 루트 로거의 로그 수준을 변경하지 않으므로, 사용자 코드의 사용자 정의 로깅 설정과 더 잘 어울립니다. ([#3307](https://github.com/pytest-dev/pytest/issues/3307))

### 버그 수정

- Windows에서 `.pyc` 파일이 손상될 수 있던 드문 경쟁 조건이 해결된 것으로 기대합니다. ([#3008](https://github.com/pytest-dev/pytest/issues/3008))
- 레거시 마크 저장소의 잘못된 데이터를 피하기 위해, cli의 마커 표현식에 적용되는 마크를 탐색할 때도 iter_marker를 사용합니다. ([#3441](https://github.com/pytest-dev/pytest/issues/3441))
- 내용이 공백으로만 이루어진 실패한 단언문의 diff를 표시할 때, 차이를 쉽게 찾을 수 있도록 먼저 `repr()`을 사용하여 이스케이프합니다. ([#3443](https://github.com/pytest-dev/pytest/issues/3443))

### 문서 개선

- 문서의 저작권 연도를 배포할 때마다 자동으로 갱신되는 범위로 변경했습니다. ([#3303](https://github.com/pytest-dev/pytest/issues/3303))

### 사소한/내부 변경 사항

- `pytest`는 이제 [python-atomicwrites](https://github.com/untitaker/python-atomicwrites) 라이브러리에 의존합니다. ([#3008](https://github.com/pytest-dev/pytest/issues/3008))
- 모든 pypi.python.org URL을 pypi.org로 업데이트했습니다. ([#3431](https://github.com/pytest-dev/pytest/issues/3431))
- `pluggy`가 `PluginManager`의 `implprefix` 인수를 사용 중단하고 있으므로, 내부 플러그인 관리자를 사용하여 `pytest_` 접두사가 붙은 훅을 감지합니다. ([#3487](https://github.com/pytest-dev/pytest/issues/3487))
- `python_api.py::approx`에서 `Mapping`과 `Sequence`를 `collections`에서 직접 임포트하는 대신 `_pytest.compat`에서 임포트합니다. `_pytest.compat`에 `Mapping`을 추가하고, Python 3.7 이상에서 `DeprecationWarning`을 피하기 위해 python 2에서는 `collections`에서, Python 3에서는 `collections.abc`에서 임포트합니다. ([#3497](https://github.com/pytest-dev/pytest/issues/3497))

## pytest 3.5.1 (2018-04-23)

### 버그 수정

- 각 테스트가 실행되기 전에 `sys.last_type`, `sys.last_value`, `sys.last_traceback`을 초기화합니다. 이 어트리뷰트는 디버깅을 돕기 위해 테스트 실행 중에 pytest가 추가하지만 초기화되지 않았기 때문에, 마지막으로 실패한 테스트의 프레임에 대한 참조가 누수되어 가비지 컬렉터가 회수할 수 없었습니다. ([#2798](https://github.com/pytest-dev/pytest/issues/2798))
- `pytest.raises`가 이제 알 수 없는 키워드 인수를 받으면 `TypeError`를 발생시킵니다. ([#3348](https://github.com/pytest-dev/pytest/issues/3348))
- `pytest.raises`가 이제 이터러블처럼 보이는 예외 클래스와 함께 동작합니다. ([#3372](https://github.com/pytest-dev/pytest/issues/3372))

### 문서 개선

- 특정 어트리뷰트를 메서드로 잘못 표시한 `caplog` 픽스처 문서의 오타를 수정했습니다. ([#3406](https://github.com/pytest-dev/pytest/issues/3406))

### 사소한/내부 변경 사항

- 인수가 기본값을 갖는 함수를 매개변수화할 때 더 명확한 오류 메시지를 추가했습니다. ([#3221](https://github.com/pytest-dev/pytest/issues/3221))
- `more_itertools.collapse`를 사용하고 내부 `_pytest.terminal.flatten` 함수를 제거했습니다. ([#3330](https://github.com/pytest-dev/pytest/issues/3330))
- Python 3.7에서 이전 모듈이 `DeprecationWarning`을 일으키므로, 일부 모듈을 `collections` 대신 `collections.abc`에서 임포트합니다. ([#3339](https://github.com/pytest-dev/pytest/issues/3339))
- record_property는 더 이상 실험적이지 않습니다. 경고 제거를 잊고 있었습니다. ([#3360](https://github.com/pytest-dev/pytest/issues/3360))
- `_`로 시작하는 픽스처는 `-v` 옵션을 추가한 경우에만 `pytest --fixtures`가 출력한다는 내용을 문서와 CLI 도움말에 언급했습니다. ([#3398](https://github.com/pytest-dev/pytest/issues/3398))

## pytest 3.5.0 (2018-03-21)

### 사용 중단과 제거

- `record_xml_property` 픽스처는 이제 더 범용적인 `record_property`로 대체되어 사용 중단되었습니다. ([#2770](https://github.com/pytest-dev/pytest/issues/2770))
- `pytest_plugins`를 최상위가 아닌 conftest.py 파일에 정의하는 것이 이제 사용 중단되었습니다. 전체 디렉터리 트리로 “누출”되기 때문입니다. 이 결정의 근거는 [문서를 참고하세요](deprecations.md#pytest-plugins-in-non-top-level-conftest-files-deprecated) ([#3084](https://github.com/pytest-dev/pytest/issues/3084))

### 기능

- 테스트가 실패할 때 캡처된 출력을 표시하는 방법을 `no`, `stdout`, `stderr`, `log` 또는 `all`(기본값)로 지정할 수 있는 새로운 `--show-capture` 명령줄 옵션입니다. ([#1478](https://github.com/pytest-dev/pytest/issues/1478))
- 루트 디렉터리를 탐색하는 규칙을 재정의하는 새로운 `--rootdir` 명령줄 옵션입니다. 자세한 내용은 문서의 [사용자 정의](reference/customize.md)를 참고하세요. ([#1642](https://github.com/pytest-dev/pytest/issues/1642))
- 픽스처가 이제 스코프에 따라 인스턴스화되며, 상위 스코프 픽스처(`session` 등)가 하위 스코프 픽스처(`function` 등)보다 먼저 인스턴스화됩니다. 같은 스코프를 가진 픽스처의 상대적 순서는 선언 순서와 의존성에 따라 그대로 유지됩니다. ([#2405](https://github.com/pytest-dev/pytest/issues/2405))
- `record_xml_property`의 이름이 `record_property`로 변경되었으며, 이제 xdist, 마커, 모든 리포터와 호환됩니다. `record_xml_property`라는 이름은 이제 사용 중단되었습니다. ([#2770](https://github.com/pytest-dev/pytest/issues/2770))
- 새로운 `--nf`, `--new-first` 옵션: 새 테스트를 먼저 실행한 다음 나머지 테스트를 실행합니다. 두 경우 모두 테스트는 파일 수정 시간으로도 정렬되며, 더 최근 파일이 먼저 옵니다. ([#3034](https://github.com/pytest-dev/pytest/issues/3034))
- 마지막 실행에서 실패한 테스트가 없을 때(또는 캐시를 찾지 못했을 때) 캐시 플러그인의 `` `--last-failed `` 기능의 동작을 `none` 또는 `all`(기본값)로 지정할 수 있는 새로운 `--last-failed-no-failures` 명령줄 옵션입니다. ([#3139](https://github.com/pytest-dev/pytest/issues/3139))
- doctest가 첫 번째 실패에서 중지하는 대신 각 스니펫에 대해 여러 실패를 표시할 수 있도록 하는 새로운 `--doctest-continue-on-failure` 명령줄 옵션입니다. ([#3149](https://github.com/pytest-dev/pytest/issues/3149))
- `junit_logging` ini 옵션이 `system-out`으로 설정되어 있으면 캡처된 로그 메시지가 생성된 junit xml 파일의 `<system-out>` 태그에 추가됩니다. 이 ini 옵션의 값이 `system-err`이면 로그가 `<system-err>`에 기록됩니다. `junit_logging`의 기본값은 `no`이며, 이는 캡처된 로그가 출력 파일에 기록되지 않음을 의미합니다. ([#3156](https://github.com/pytest-dev/pytest/issues/3156))
- 라이브 로그가 활성화되어 있을 때 로깅 플러그인이 `pytest_runtest_logstart` 및 `pytest_runtest_logfinish` 훅을 처리할 수 있도록 했습니다. ([#3189](https://github.com/pytest-dev/pytest/issues/3189))
- 명령줄에 `--log-cli-level`을 전달하면 이제 라이브 로깅이 자동으로 활성화됩니다. ([#3190](https://github.com/pytest-dev/pytest/issues/3190))
- 수집 시점에 개별 테스트를 선택 해제할 수 있는 명령줄 옵션 `--deselect`를 추가했습니다. ([#3198](https://github.com/pytest-dev/pytest/issues/3198))
- pdb에 진입하기 전에 캡처된 로그가 출력됩니다. ([#3204](https://github.com/pytest-dev/pytest/issues/3204))
- 선택 해제된 항목 수가 이제 테스트가 실행되기 전에 표시됩니다. 예: `collected X items / Y deselected`. ([#3213](https://github.com/pytest-dev/pytest/issues/3213))
- 내장 모듈 `platform`을 이제 `pytest.mark`의 표현식에서 사용할 수 있습니다. ([#3236](https://github.com/pytest-dev/pytest/issues/3236))
- *short test summary info* 섹션이 이제 터미널에서 트레이스백과 경고 뒤에 표시됩니다. ([#3255](https://github.com/pytest-dev/pytest/issues/3255))
- 상세 수준을 명시적으로 설정하는 새로운 `--verbosity` 플래그입니다. ([#3296](https://github.com/pytest-dev/pytest/issues/3296))
- `pytest.approx`가 이제 numpy 배열과 스칼라의 비교를 받아들입니다. ([#3312](https://github.com/pytest-dev/pytest/issues/3312))

### 버그 수정

- Python 2.7에서 스트림 캡처에 사용되는 임시 파일을 닫을 때 발생하는 `IOError`를 억제합니다. ([#2370](https://github.com/pytest-dev/pytest/issues/2370))
- `caplog` 픽스처의 `clear()` 메서드가 `records`는 지우지만 `text` 프로퍼티는 지우지 않던 문제를 수정했습니다. ([#3297](https://github.com/pytest-dev/pytest/issues/3297))
- 테스트 수집 중 stdin을 읽을 수 없을 때도, `DontReadFromStdin` 객체가 이터러블로 동작하며 크래시 없이 이터레이터로 해석될 수 있습니다. ([#3314](https://github.com/pytest-dev/pytest/issues/3314))

### 문서 개선

- 문서에 [레퍼런스](reference/reference.md) 페이지를 추가했습니다. ([#1713](https://github.com/pytest-dev/pytest/issues/1713))

### 사소한/내부 변경 사항

- `attrs`의 최소 요구 버전을 `17.4.0`으로 변경했습니다. ([#3228](https://github.com/pytest-dev/pytest/issues/3228))
- 기본 디렉터리에서 실행할 때 모든 테스트가 통과하도록 예제 디렉터리의 이름을 변경했습니다. ([#3245](https://github.com/pytest-dev/pytest/issues/3245))
- 내부 `mark.py` 모듈이 패키지로 바뀌었습니다. ([#3250](https://github.com/pytest-dev/pytest/issues/3250))
- `pytest`는 이제 [more-itertools](https://github.com/erikrose/more-itertools) 패키지에 의존합니다. ([#3265](https://github.com/pytest-dev/pytest/issues/3265))
- `-c`로 전달된 `.cfg` 파일에서 `[pytest]` 섹션을 사용하면 경고가 발생하도록 했습니다 ([#3268](https://github.com/pytest-dev/pytest/issues/3268))
- `nodeids`를 이제 `FSCollector` 및 `Node` 생성자에 명시적으로 전달할 수 있습니다. ([#3291](https://github.com/pytest-dev/pytest/issues/3291))
- `attrs` 기능을 사용하고 레거시 Python 버전을 위한 오래된 지원 코드를 제거하도록 `FormattedExcinfo`를 내부적으로 리팩터링했습니다. ([#3292](https://github.com/pytest-dev/pytest/issues/3292))
- 상세 수준이 내부적으로 처리되는 방식을 통일하도록 리팩터링했습니다. ([#3296](https://github.com/pytest-dev/pytest/issues/3296))
- argparse와 더 잘 통합되도록 내부 리팩터링을 했습니다. ([#3304](https://github.com/pytest-dev/pytest/issues/3304))
- doc/en/usage.rst에서 픽스처를 호출하는 파이썬 예제를 수정했습니다 ([#3308](https://github.com/pytest-dev/pytest/issues/3308))

## pytest 3.4.2 (2018-03-04)

### 버그 수정

- 캡처 옵션이 `no`일 때 진행 정보를 제거했습니다. ([#3203](https://github.com/pytest-dev/pytest/issues/3203))
- bindir 검사를 `exists`에서 `isdir`로 리팩터링했습니다. ([#3241](https://github.com/pytest-dev/pytest/issues/3241))
- `Decimal` 값과 함께 `approx`를 사용할 때 발생하던 `TypeError` 문제를 수정했습니다. ([#3247](https://github.com/pytest-dev/pytest/issues/3247))
- `request` 픽스처를 사용할 때 생성되던 참조 순환을 수정했습니다. ([#3249](https://github.com/pytest-dev/pytest/issues/3249))
- `-c` 옵션으로 전달된 `*.cfg` 파일의 `[tool:pytest]` 섹션이 이제 올바르게 인식됩니다. ([#3260](https://github.com/pytest-dev/pytest/issues/3260))

### 문서 개선

- 플러그인 목록에 로깅 플러그인을 추가했습니다. ([#3209](https://github.com/pytest-dev/pytest/issues/3209))

### 사소한/내부 변경 사항

- fixture.rst의 사소한 오타를 수정했습니다 ([#3259](https://github.com/pytest-dev/pytest/issues/3259))

## pytest 3.4.1 (2018-02-20)

### 버그 수정

- `--pdb`를 사용할 때 발생할 수 있는 오류를 피하기 위해 `doctest.UnexpectedException` 임포트를 최상위 수준으로 옮겼습니다. ([#1810](https://github.com/pytest-dev/pytest/issues/1810))
- pdb에 진입하기 전에 캡처된 stdout/stderr을 출력하도록 추가하고, 출력 캡처에 대해 거짓 음성을 내던 테스트를 개선했습니다. ([#3052](https://github.com/pytest-dev/pytest/issues/3052))
- 필요 이상으로 픽스처가 생성될 수 있던, 매개변수화된 픽스처를 사용하는 테스트의 순서를 수정했습니다. ([#3161](https://github.com/pytest-dev/pytest/issues/3161))
- “테스트 실행” 훅 밖의 훅에서 이루어지는 로깅이 내부 오류를 일으키던 버그를 수정했습니다. ([#3184](https://github.com/pytest-dev/pytest/issues/3184))
- pypi의 `mock.patch`가 설치되고 임포트되어 있을 때 `unittest.mock.patch` 데코레이터가 주입한 인수를 올바르게 감지합니다. ([#3206](https://github.com/pytest-dev/pytest/issues/3206))
- `match=`를 사용한 `pytest.raises()`가 실패할 때 표시되는 오류가 이제 무슨 일이 일어났는지 더 명확히 알려 줍니다. 예외가 발생하지 않은 경우에는 예외가 발생했지만 매칭되지 않았다는 잘못된 인상을 주므로 “matching ‘…’” 부분이 제거되었습니다. 잘못된 예외가 발생한 경우에는 이제 매칭되지 않은 텍스트에 대해 불평하는 대신 (`match=` 없는 `pytest.raised()`처럼) 그 예외가 던져집니다. ([#3222](https://github.com/pytest-dev/pytest/issues/3222))
- macOS의 doctest에서 출력 캡처 처리를 수정했습니다. ([#985](https://github.com/pytest-dev/pytest/issues/985))

### 문서 개선

- `pytest.raises`의 `match` 및 `message` 인수에 대한 Sphinx 매개변수 문서를 추가했습니다. ([#3202](https://github.com/pytest-dev/pytest/issues/3202))

### 사소한/내부 변경 사항

- pytest의 배포 절차가 변경되어 이제 Travis에서 PyPI로 직접 배포됩니다. ([#3060](https://github.com/pytest-dev/pytest/issues/3060))
- 이름 규칙을 준수하기 위해 `ParameterSet._for_parameterize()`의 이름을 `_for_parametrize()`로 변경했습니다. ([#3166](https://github.com/pytest-dev/pytest/issues/3166))
- mac에서 실패하는 pdb/doctest 테스트를 건너뜁니다. ([#985](https://github.com/pytest-dev/pytest/issues/985))

## pytest 3.4.0 (2018-01-30)

### 사용 중단과 제거

- 더 나은 Python 2/3 호환성을 위해 이제 모든 pytest 클래스가 `object`를 상속합니다. 아주 드문 예외적인 경우를 제외하면 사용자 코드에 영향을 주지 않을 것입니다. ([#2147](https://github.com/pytest-dev/pytest/issues/2147))

### 기능

- `@pytest.mark.parametrize`에 빈 매개변수 집합이 주어졌을 때 적용할 마크를 선택하는 `empty_parameter_set_mark` ini 옵션을 도입했습니다. 유효한 옵션은 `skip`(기본값)과 `xfail`입니다. 오류 발생 가능성이 더 낮다고 간주되므로, 향후 릴리스에서 기본값을 `xfail`로 변경할 계획이라는 점에 유의하세요. ([#2527](https://github.com/pytest-dev/pytest/issues/2527))
- **호환되지 않는 변경**: 커뮤니티의 피드백에 따라 [로깅](how-to/logging.md) 기능이 일부 변경되었습니다. 자세한 내용은 [로깅 문서](how-to/logging.md#log-changes-3-4)를 참고하세요. ([#3013](https://github.com/pytest-dev/pytest/issues/3013))
- 캡처가 비활성화되면(`-s`) 콘솔 출력이 “classic” 모드로 대체됩니다. 그렇지 않으면 출력이 쓸모없을 정도로 엉망이 됩니다. ([#3038](https://github.com/pytest-dev/pytest/issues/3038))
- [`pytest_runtest_logstart`](reference/reference.md#std-hook-pytest_runtest_logstart)와 유사하게 테스트 항목의 실행이 끝났을 때 호출되는 새로운 [`pytest_runtest_logfinish`](reference/reference.md#std-hook-pytest_runtest_logfinish) 훅입니다. ([#3101](https://github.com/pytest-dev/pytest/issues/3101))
- 많은 픽스처를 사용하는 테스트를 수집할 때의 성능을 개선했습니다. ([#3107](https://github.com/pytest-dev/pytest/issues/3107))
- `"setup"`, `"call"`, `"teardown"` 테스트 단계에 대해 캡처된 레코드에 접근할 수 있는 새로운 `caplog.get_records(when)` 메서드입니다. ([#3117](https://github.com/pytest-dev/pytest/issues/3117))
- JUnit 보고서의 `<testcase>` xml 노드에서 어트리뷰트를 수정하고 삽입할 수 있는 새로운 픽스처 `record_xml_attribute`입니다. ([#3130](https://github.com/pytest-dev/pytest/issues/3130))
- `.cache`라는 이름만으로는 pytest가 사용한다는 점이 명확하지 않다는 커뮤니티의 피드백에 따라, 기본 캐시 디렉터리의 이름이 `.cache`에서 `.pytest_cache`로 변경되었습니다. ([#3138](https://github.com/pytest-dev/pytest/issues/3138))
- 라이브 로그 출력에서 levelname 열에 색상을 적용합니다. ([#3142](https://github.com/pytest-dev/pytest/issues/3142))

### 버그 수정

- wait() 대신 flush()를 사용하여 macOS에서 멈추던 pexpect 테스트를 수정했습니다. ([#2022](https://github.com/pytest-dev/pytest/issues/2022))
- `pytester` 플러그인으로 프로세스 내 pytest를 실행한 후 Python 상태를 복원하는 문제를 수정했습니다. 여러 번의 프로세스 내 pytest 실행을 사용하는 테스트에서 이후 실행이 이전 실행에서 누출된 전역 인터프리터 변경에 의존한다면 테스트가 깨질 수 있습니다. ([#3016](https://github.com/pytest-dev/pytest/issues/3016))
- 플러그인 setup 훅 전에 테스트가 중단되었을 때 플러그인 보고 훅을 건너뛰는 문제를 수정했습니다. ([#3074](https://github.com/pytest-dev/pytest/issues/3074))
- 정리 단계에서 테스트가 실패할 때 보고되는 진행률을 수정했습니다. ([#3088](https://github.com/pytest-dev/pytest/issues/3088))
- **호환되지 않는 변경**: `-o/--override` 옵션이 더 이상 나머지 옵션을 모두 집어삼키지 않습니다. 이전 방식은 뜻밖의 동작으로 이어질 수 있었습니다. 예를 들어 `/path/to/test.py`가 `-o` 명령줄 인수의 일부로 간주되어 `pytest -o foo=1 /path/to/test.py`가 실패했습니다. 이에 따라 이제 여러 설정을 재정의하려면 `pytest -o foo=1 -o bar=2`처럼 여러 개의 `-o` 플래그가 필요합니다. ([#3103](https://github.com/pytest-dev/pytest/issues/3103))

### 문서 개선

- `hookwrapper=True`와 함께 사용할 수 없는 (`historic=True`로 정의된) 훅을 문서화했습니다. ([#2423](https://github.com/pytest-dev/pytest/issues/2423))
- 경고 캡처가 기본적으로 경고 필터를 변경하지 않음을 명확히 했습니다. ([#2457](https://github.com/pytest-dev/pytest/issues/2457))
- None을 반환하는 픽스처 함수와 함께 pytest_fixture_setup을 사용할 때 발생할 수 있는 혼동을 명확히 했습니다. ([#2698](https://github.com/pytest-dev/pytest/issues/2698))
- pytest에서 사용되는 doctest 플래그에 대한 문장의 표현을 수정했습니다. ([#3076](https://github.com/pytest-dev/pytest/issues/3076))
- 문서의 링크에 `http://*.rtfd.org`보다 `https://*.readthedocs.io`를 우선하여 사용합니다. ([#3092](https://github.com/pytest-dev/pytest/issues/3092))
- 시작하기 가이드의 가독성(표현, 문법)을 개선했습니다 ([#3131](https://github.com/pytest-dev/pytest/issues/3131))
- 임포트 캐시 때문에 같은 프로세스에서 pytest.main을 여러 번 호출하는 것은 권장되지 않는다는 참고 사항을 추가했습니다. ([#3143](https://github.com/pytest-dev/pytest/issues/3143))

### 사소한/내부 변경 사항

- 키워드 표현식이 구문 오류를 일으키면 간단하고 이해하기 쉬운 오류를 표시합니다(예를 들어 `"-k foo and import"`는 표현식에서 `import` 키워드를 사용할 수 없다는 오류를 표시합니다). ([#2953](https://github.com/pytest-dev/pytest/issues/2953))
- 매개변수화된 테스트의 자동 ID 생성을, 대체 인수 이름에 카운터를 붙인 것 대신 함수의 `__name__` 어트리뷰트를 사용하도록 변경했습니다. ([#2976](https://github.com/pytest-dev/pytest/issues/2976))
- py.std를 표준 라이브러리 임포트로 교체했습니다. ([#3067](https://github.com/pytest-dev/pytest/issues/3067))
- 로깅 문서에서 ‘you’를 ‘your’로 바로잡았습니다. ([#3129](https://github.com/pytest-dev/pytest/issues/3129))

## pytest 3.3.2 (2017-12-25)

### 버그 수정

- pytester: fd 누수 감지기에서 현재 사용자 메타데이터를 얻는 데 사용되는 파일을 무시합니다. ([#2784](https://github.com/pytest-dev/pytest/issues/2784))
- 픽스처가 반환한 객체가 가비지 컬렉터에 의해 전혀 소멸되지 않던 **메모리 누수**를 수정했습니다. ([#2981](https://github.com/pytest-dev/pytest/issues/2981))
- Python 2에서 심볼릭 링크를 변환하지 않도록 pyargs를 파일 이름으로 변환하는 과정을 수정했습니다. ([#2985](https://github.com/pytest-dev/pytest/issues/2985))
- 이제 테스트 모듈뿐만 아니라 플러그인에 대해서도 `PYTEST_DONT_REWRITE`를 확인합니다. ([#2995](https://github.com/pytest-dev/pytest/issues/2995))

### 문서 개선

- 여러 매개변수화 인수의 동작에 대해 명확히 하는 참고 사항을 추가했습니다 ([#3001](https://github.com/pytest-dev/pytest/issues/3001))

### 사소한/내부 변경 사항

- 코드 정리. ([#3015](https://github.com/pytest-dev/pytest/issues/3015), [#3021](https://github.com/pytest-dev/pytest/issues/3021))
- `_ast`의 임포트와 참조를 `ast`로 교체하여 코드를 정리했습니다. ([#3018](https://github.com/pytest-dev/pytest/issues/3018))

## pytest 3.3.1 (2017-12-05)

### 버그 수정

- `-p no:<plugin>`이 아무 효과가 없던 문제를 수정했습니다. ([#2920](https://github.com/pytest-dev/pytest/issues/2920))
- Python 2에서 인수에 문자열이 아닌 값이 포함된 경고의 회귀를 수정했습니다. ([#2956](https://github.com/pytest-dev/pytest/issues/2956))
- `PYTEST_CURRENT_TEST`를 설정할 때 항상 널 바이트를 이스케이프합니다. ([#2957](https://github.com/pytest-dev/pytest/issues/2957))
- 실제로 수집된 테스트가 없을 때 `testmon` 플러그인을 사용하면 발생하던 `ZeroDivisionError`를 수정했습니다. ([#2971](https://github.com/pytest-dev/pytest/issues/2971))
- `TerminalReporter._tw`의 별칭인 `TerminalReporter.writer`를 되살렸습니다. 이 별칭은 `3.3.0` 릴리스에서 실수로 제거되었습니다. ([#2984](https://github.com/pytest-dev/pytest/issues/2984))
- `pytest-capturelog` 플러그인도 이제 차단 목록에 올라, 이 플러그인이 여전히 설치된 상태로 pytest를 실행할 때의 오류를 피합니다. ([#3004](https://github.com/pytest-dev/pytest/issues/3004))

### 문서 개선

- `pytest-localserver` 플러그인에 대한 깨진 링크를 수정했습니다. ([#2963](https://github.com/pytest-dev/pytest/issues/2963))

### 사소한/내부 변경 사항

- `CONTRIBUTING.rst`의 GitHub “bugs” 링크를 업데이트했습니다 ([#2949](https://github.com/pytest-dev/pytest/issues/2949))

## pytest 3.3.0 (2017-11-23)

### 사용 중단과 제거

- pytest는 더 이상 Python **2.6**과 **3.3**을 지원하지 않습니다. 이들 Python 버전은 이미 얼마 전에 EOL이 되었으며 pytest 코어 팀에 유지 관리 및 호환성 비용을 발생시킵니다. 커뮤니티의 나머지 부분과 보조를 맞추어 이 버전부터 더 이상 지원하지 않기로 결정했습니다. 해당 버전이 여전히 필요한 사용자는 pytest를 `<3.3`으로 고정해야 합니다. ([#2812](https://github.com/pytest-dev/pytest/issues/2812))
- 내부 `_preloadplugins()` 함수를 제거했습니다. 이 제거는 `pytest_namespace()` 훅 사용 중단의 일부입니다. ([#2636](https://github.com/pytest-dev/pytest/issues/2636))
- `CallSpec2`가 잘못된 키워드 매핑 대신 마크 리스트를 갖도록 내부적으로 변경했습니다. 이로써 내부 `CallSpec2` 클래스의 keywords 어트리뷰트가 제거되었습니다. ([#2672](https://github.com/pytest-dev/pytest/issues/2672))
- ParameterSet.deprecated_arg_dict를 제거했습니다. 이는 공개 api가 아니며 밑줄이 없는 것은 이름을 잘못 지은 것이었습니다. ([#2675](https://github.com/pytest-dev/pytest/issues/2675))
- 여러 타입을 가질 수 있는 내부 어트리뷰트 `Node._evalskip`을 제거하고 불리언 `Node._skipped_by_mark`로 교체했습니다. ([#2767](https://github.com/pytest-dev/pytest/issues/2767))
- `pytest.fixture`에 전달되는 `params` 리스트는 이제 `pytest.fixture` 호출 시점에 모든 면에서 불변이며 고정된 것으로 간주됩니다. 이전에는 픽스처가 처음 호출되기 전에 리스트를 변경할 수 있어 일종의 동적 매개변수화(예: 명령줄 옵션에 따른 업데이트)가 가능했지만, 이는 내부 구현을 복잡하게 만들고 일부 내부 정리를 가로막는 원치 않는 구현 세부 사항이었습니다. 자세한 내용과 권장되는 우회 방법은 이슈 [#2959](https://github.com/pytest-dev/pytest/issues/2959)를 참고하세요.

### 기능

- `pytest_fixture_post_finalizer` 훅이 이제 `request` 인수를 받을 수 있습니다. ([#2124](https://github.com/pytest-dev/pytest/issues/2124))
- 픽스처의 사용 가능한 인수를 결정하는 compat.py의 이전 인트로스펙션 코드를 Python 3에서는 inspect.signature로, Python 2에서는 funcsigs.signature로 교체했습니다. 이는 함수의 `__signature__` 선언을 존중할 것입니다. ([#2267](https://github.com/pytest-dev/pytest/issues/2267))
- 전역 `pytestmark` 변수가 있는 테스트를 한 번만 보고합니다. ([#2549](https://github.com/pytest-dev/pytest/issues/2549))
- 이제 pytest는 테스트를 실행하는 동안 전체 진행률을 백분율로 표시합니다. `console_output_style` 설정을 `classic`으로 지정하면 이전 출력 스타일을 사용할 수 있습니다. ([#2657](https://github.com/pytest-dev/pytest/issues/2657))
- `match` 키워드를 추가하여 `warns` 시그니처를 `raises`와 일치시켰습니다. ([#2708](https://github.com/pytest-dev/pytest/issues/2708))
- pytest가 이제 표준 `logging` 모듈의 출력을 캡처하여 표시합니다. `pytest.ini`와 명령줄에서 옵션을 지정하거나, 개별 테스트 중에 마커를 사용하여 캡처할 로깅 수준을 제어할 수 있습니다. 또한 (예를 들어 `capsys`와 비슷하게) 특정 테스트 중에 캡처된 로그를 테스트할 수 있는 `caplog` 픽스처를 사용할 수 있습니다. 자세한 내용은 [로깅 문서](how-to/logging.md)를 참고하세요. 이 기능은 인기 있는 [pytest-catchlog](https://pypi.org/project/pytest-catchlog) 플러그인을 병합하여 도입되었습니다. [@thisch](https://github.com/sponsors/thisch)님께 감사드립니다. 병합 과정에서 더 이상 사용되지 않는 `pytest-capturelog`와의 하위 호환 인터페이스가 제거되었다는 점에 유의하세요. ([#2794](https://github.com/pytest-dev/pytest/issues/2794))
- `pytest.skip()`에 전체 모듈을 건너뛸 수 있게 하는 `allow_module_level` 키워드 인수를 추가했습니다. ([#2808](https://github.com/pytest-dev/pytest/issues/2808))
- PYTEST_ADDOPTS에 `file_or_dir`, `-c`, `-o`를 설정할 수 있도록 했습니다. ([#2824](https://github.com/pytest-dev/pytest/issues/2824))
- stdout/stderr 캡처 결과를 `namedtuple`로 반환하여, `out`과 `err`에 어트리뷰트로 접근할 수 있습니다. ([#2879](https://github.com/pytest-dev/pytest/issues/2879))
- `readouterr()`에서 bytes를 반환하는 `capfd`의 변형인 `capfdbinary`를 추가했습니다. ([#2923](https://github.com/pytest-dev/pytest/issues/2923))
- `readouterr()`에서 bytes를 반환하는 `capsys`의 변형인 `capsysbinary`를 추가했습니다. ([#2934](https://github.com/pytest-dev/pytest/issues/2934))
- `--doctest-modules`로 실행할 때 `setup.py` 파일을 건너뛰는 기능을 구현했습니다. ([#502](https://github.com/pytest-dev/pytest/issues/502))

### 버그 수정

- `capsys/capfd.disabled()` 컨텍스트 관리자 이후 출력 캡처를 재개합니다. ([#1993](https://github.com/pytest-dev/pytest/issues/1993))
- `pytest_fixture_setup` 및 `pytest_fixture_post_finalizer` 훅이 이제 모든 `conftest.py` 파일에 대해 호출됩니다. ([#2124](https://github.com/pytest-dev/pytest/issues/2124))
- 플러그인을 로드하는 동안 예외가 발생하면 pytest가 더 이상 원래 트레이스백을 숨기지 않습니다. Python 2에서는 어느 플러그인에서 발생했는지 설명하는 새 메시지와 함께 원래 트레이스백을 표시합니다. Python 3에서는 정규화된 예외 2개, 즉 플러그인을 로드하는 동안 발생한 원래 예외와 플러그인 로드에 대해 pytest가 던지는 예외를 표시합니다. ([#2491](https://github.com/pytest-dev/pytest/issues/2491))
- `capsys`와 `capfd`를 이제 다른 픽스처에서 사용할 수 있습니다. ([#2709](https://github.com/pytest-dev/pytest/issues/2709))
- 내부 `pytester` 플러그인이 `bytes` 인수를 `utf-8`로 올바르게 인코딩합니다. ([#2738](https://github.com/pytest-dev/pytest/issues/2738))
- `testdir`이 이제 임시 디렉터리를 생성할 때 `tmpdir`과 같은 방법을 사용합니다. 이로 인해 `testdir` 디렉터리의 최종 구조가 약간 변경되지만, 일반적인 상황에서는 사용에 영향을 주지 않을 것이며 여러 잠재적인 문제를 방지합니다. ([#2751](https://github.com/pytest-dev/pytest/issues/2751))
- 유니코드 메시지를 가진 경고가 ascii와 호환되는 메시지인 경우에도 pytest가 더 이상 비 ascii 호환이라고 불평하지 않습니다. 그 결과 유니코드 메시지를 가진 경고는 안전을 위해 먼저 ascii 표현으로 변환됩니다. ([#2809](https://github.com/pytest-dev/pytest/issues/2809))
- `--maxfail`에 도달했을 때 pytest 명령의 반환값을 `2`(중단됨)에서 `1`(실패함)로 변경했습니다. ([#2845](https://github.com/pytest-dev/pytest/issues/2845))
- 재작성해서는 안 되는 모듈을 재작성하게 될 수 있던 단언문 재작성의 문제를 수정했습니다. ([#2939](https://github.com/pytest-dev/pytest/issues/2939))
- `pytest.ini`에서 설명이 없는 마크를 처리합니다. ([#2942](https://github.com/pytest-dev/pytest/issues/2942))

### 사소한/내부 변경 사항

- 코드 유지 관리를 쉽게 하기 위해 pytest가 이제 내부 구조에 [attrs](https://pypi.org/project/attrs)를 사용하며 이에 의존합니다. ([#2641](https://github.com/pytest-dev/pytest/issues/2641))
- `six`를 사용하도록 내부 Python 2/3 호환 코드를 리팩터링했습니다. ([#2642](https://github.com/pytest-dev/pytest/issues/2642))
- `pluggy`를 더 이상 벤더링하지 않습니다. 별 이점도 없이 최신 변경 사항을 놓치고 있기 때문입니다 ([#2719](https://github.com/pytest-dev/pytest/issues/2719))
- 내부 리팩터링: 더 새로운 Python 3 버전에서 backslashreplace 오류 핸들러를 사용하여 ascii 문자열 이스케이프를 단순화했습니다. ([#2734](https://github.com/pytest-dev/pytest/issues/2734))
- unittest 플러그인에서 불필요한 마크 평가기를 제거했습니다 ([#2767](https://github.com/pytest-dev/pytest/issues/2767))
- `Metafunc.addcall`을 호출하면 이제 사용 중단 경고가 발생합니다. 이 함수는 `pytest-4.0`에서 제거될 예정입니다. ([#2876](https://github.com/pytest-dev/pytest/issues/2876))
- parameterset 추출을 내부적으로 더 유지 관리하기 쉬운 위치로 옮겼습니다. ([#2877](https://github.com/pytest-dev/pytest/issues/2877))
- 스코프 노드 조회를 단순화하는 내부 리팩터링입니다. ([#2910](https://github.com/pytest-dev/pytest/issues/2910))
- 지원되지 않는 Python 버전에 pip가 pytest를 설치하지 못하도록 `pytest`를 설정했습니다. ([#2922](https://github.com/pytest-dev/pytest/issues/2922))

## pytest 3.2.5 (2017-11-15)

### 버그 수정

- 일부 설치 환경에서 버전 충돌을 일으킬 수 있으므로 `pytest`에서 `py<1.5` 제한을 제거했습니다. ([#2926](https://github.com/pytest-dev/pytest/issues/2926))

## pytest 3.2.4 (2017-11-13)

### 버그 수정

- 다른 루트 디렉터리에서 `--pyargs`로 실행하면 항목의 `parent.nodeid`가 비어 있던 버그를 수정했습니다. ([#2775](https://github.com/pytest-dev/pytest/issues/2775))
- argnames를 키워드 인수로 지정했을 때 `@pytest.parametrize`에서 발생하던 문제를 수정했습니다. ([#2819](https://github.com/pytest-dev/pytest/issues/2819))
- INI 설정에서 마커 이름을 읽을 때 공백을 제거합니다. ([#2856](https://github.com/pytest-dev/pytest/issues/2856))
- 독스트링에서 실패한 예제의 줄 번호가 9 미만이면 pytest 출력에 doctest 소스의 전체 컨텍스트를 표시합니다. ([#2882](https://github.com/pytest-dev/pytest/issues/2882))
- 접두사를 공유하는 폴더와 매칭되는 것을 피하기 위해 픽스처 경로를 실제 경로 세그먼트와 매칭합니다. ([#2836](https://github.com/pytest-dev/pytest/issues/2836))

### 문서 개선

- conftest.py에 대한 전용 섹션을 도입했습니다. ([#1505](https://github.com/pytest-dev/pytest/issues/1505))
- `xfail` 문서에서 `xpass`를 명시적으로 언급합니다. ([#1997](https://github.com/pytest-dev/pytest/issues/1997))
- example/parametrize 문서에 pytest.param 예제를 추가했습니다. ([#2658](https://github.com/pytest-dev/pytest/issues/2658))
- 픽스처 매개변수 제안의 표현을 명확히 했습니다 ([#2893](https://github.com/pytest-dev/pytest/issues/2893))
- 시작하기 문서의 지원 버전 목록에 python 3.6을 추가했습니다. ([#2903](https://github.com/pytest-dev/pytest/issues/2903))
- 사용 가능한 픽스처 스코프에 대한 문서를 명확히 했습니다. ([#538](https://github.com/pytest-dev/pytest/issues/538))
- `python -m pytest` 호출이 현재 디렉터리를 sys.path에 추가한다는 내용의 문서를 추가했습니다. ([#911](https://github.com/pytest-dev/pytest/issues/911))

## pytest 3.2.3 (2017-10-03)

### 버그 수정

- 접두사가 주어지지 않았을 때 탭 완성에서 발생하던 크래시를 수정했습니다. ([#2748](https://github.com/pytest-dev/pytest/issues/2748))
- 한 객체가 `MarkDecorator`의 인스턴스가 아니면 `MarkDecorator`의 동등성 검사 함수(`__eq__`)가 `False`를 반환합니다. ([#2758](https://github.com/pytest-dev/pytest/issues/2758))
- `pytest --fixtures-per-test`를 실행할 때 항목에 _fixtureinfo 어트리뷰트가 없어도(예: doctest) 크래시하지 않습니다 ([#2788](https://github.com/pytest-dev/pytest/issues/2788))

### 문서 개선

- `-k` 옵션의 도움말 텍스트에, 제공된 표현식과 이름이 매칭되는 특정 테스트를 선택하지 않기 위해 `not`을 사용하는 예제를 추가했습니다. ([#1442](https://github.com/pytest-dev/pytest/issues/1442))
- `metafunc.parametrize`를 여러 번 호출하는 것에 대한 참고 사항을 `parametrize.rst`에 추가했습니다. ([#1548](https://github.com/pytest-dev/pytest/issues/1548))

### 사소한/내부 변경 사항

- 예상된 실패가 통과하기 시작하면 즉시 잡아낼 수 있도록 pytest 자체 테스트 스위트에 `xfail_strict=True`를 설정했습니다. ([#2722](https://github.com/pytest-dev/pytest/issues/2722))
- 마커에 콜러블을 전달하는 예제의 오타를 수정했습니다(example/markers.rst) ([#2765](https://github.com/pytest-dev/pytest/issues/2765))

## pytest 3.2.2 (2017-09-06)

### 버그 수정

- 사용 중단된 `request.getfuncargvalue()`를 호출하면 이제 호출의 소스가 표시됩니다. ([#2681](https://github.com/pytest-dev/pytest/issues/2681))
- `@staticmethod`로 선언된 테스트에서 픽스처를 사용할 수 있도록 했습니다. ([#2699](https://github.com/pytest-dev/pytest/issues/2699))
- 수집 중의 예외적인 경우를 수정했습니다. 접근 시 `pytest.fail`을 발생시키는 어트리뷰트가 전체 수집을 중단시켰습니다. ([#2707](https://github.com/pytest-dev/pytest/issues/2707))
- 유니코드와 UTF-8 인수가 섞여 있을 때의 `ReprFuncArgs`를 수정했습니다. ([#2731](https://github.com/pytest-dev/pytest/issues/2731))

### 문서 개선

- 사용자 정의 마커를 다루는 예제에 `pytest.mark.MARKER_NAME.__call__`과 비교하여 `pytest.mark.MARKER_NAME.with_args`의 사용법을 보여 주는 예제를 추가했습니다 ([#2604](https://github.com/pytest-dev/pytest/issues/2604))
- 간단한 예제 중 하나에서 `pytest_collection_modifyitems()`를 사용하여 명령줄 옵션에 따라 테스트를 건너뜁니다. 이로써 옵션을 공유할 수 있으면서도 인수 파싱 전에 `pytest.config`에 접근하는 사용자 오류를 방지합니다. ([#2653](https://github.com/pytest-dev/pytest/issues/2653))

### 사소한/내부 변경 사항

- ‘Good Practices/Manual Integration’ 코드 스니펫의 사소한 오류를 수정했습니다. ([#2691](https://github.com/pytest-dev/pytest/issues/2691))
- goodpractices.rst의 오타를 수정했습니다. ([#2721](https://github.com/pytest-dev/pytest/issues/2721))
- `--resultlog` 사용 중단에 대한 사용자 안내를 개선했습니다. ([#2739](https://github.com/pytest-dev/pytest/issues/2739))

## pytest 3.2.1 (2017-08-08)

### 버그 수정

- 테스트 항목을 하나만 수집할 때 발생하던 작은 터미널 결함을 수정했습니다. ([#2579](https://github.com/pytest-dev/pytest/issues/2579))
- Windows에서 플러그인 파일을 재작성 대상으로 자동 표시할 때 `/`를 파일 구분자로 올바르게 간주합니다. ([#2591](https://github.com/pytest-dev/pytest/issues/2591))
- `PYTEST_CURRENT_TEST` 환경 변수를 설정할 때 테스트 이름을 올바르게 이스케이프합니다. ([#2644](https://github.com/pytest-dev/pytest/issues/2644))
- `sys.stdout`이 `io` 모듈의 전체 버퍼 프로토콜을 구현하지 않는 스트림 유사 객체로 교체되었을 때 Windows 및 Python 3.6+에서 발생하던 오류를 수정했습니다. 특히 이는 해당 플랫폼의 `pytest-xdist` 사용자에게 영향을 줍니다. ([#2666](https://github.com/pytest-dev/pytest/issues/2666))

### 문서 개선

- 어떤 pytest 기능이 `unittest`와 함께 동작하는지 명시적으로 문서화했습니다. ([#2626](https://github.com/pytest-dev/pytest/issues/2626))

## pytest 3.2.0 (2017-07-30)

### 사용 중단과 제거

- 뜻밖의/일관되지 않은 동작을 피하기 위해 `pytest.approx`가 더 이상 `>`, `>=`, `<`, `<=` 연산자를 지원하지 않습니다. 자세한 내용은 [`approx()`](reference/reference.md#pytest.approx "pytest.approx") 문서를 참고하세요. ([#2003](https://github.com/pytest-dev/pytest/issues/2003))
- pytest API의 현재 클래스에 있는 모든 구식(old-style) 클래스 고유의 동작은 이 시점부터 사용 중단된 것으로 간주되며 향후 릴리스에서 제거될 예정입니다. 이는 Python 2 사용자에게만, 그것도 드문 상황에서만 영향을 줍니다. ([#2147](https://github.com/pytest-dev/pytest/issues/2147))
- `pytest.mark.parametrize`의 매개변수에 마크를 사용하면 이제 사용 중단 경고가 발생합니다. 매개변수에 마크를 적용하려면 대신 `pytest.param`을 사용하세요. ([#2427](https://github.com/pytest-dev/pytest/issues/2427))

### 기능

- approx에 numpy 배열(및 딕셔너리) 지원을 추가했습니다. ([#1994](https://github.com/pytest-dev/pytest/issues/1994))
- 이제 테스트 함수 객체에는, 부모 클래스나 모듈에서 상속된 마크와 구별하여 테스트 함수에 직접 적용된 마크의 리스트를 담은 `pytestmark` 어트리뷰트가 있습니다. ([#2516](https://github.com/pytest-dev/pytest/issues/2516))
- 수집 시 기본적으로 로컬 가상 환경을 무시합니다. `--collect-in-virtualenv`로 이 동작을 재정의할 수 있습니다. ([#2518](https://github.com/pytest-dev/pytest/issues/2518))
- `@staticmethod` 데코레이터가 적용된 클래스 메서드가 테스트 함수 수집 후보가 될 수 있도록 했습니다. (Python 2.7 이상에만 해당합니다. Python 2.6은 여전히 정적 메서드를 무시합니다.) ([#2528](https://github.com/pytest-dev/pytest/issues/2528))
- 마크에 함수/클래스를 유일한 인수로 전달할 수 있도록 `mark.with_args`를 도입했습니다. ([#2540](https://github.com/pytest-dev/pytest/issues/2540))
- 새로운 `cache_dir` ini 옵션: 캐시 플러그인의 내용이 저장되는 디렉터리를 설정합니다. 디렉터리는 상대 경로 또는 절대 경로일 수 있습니다. 상대 경로이면 `rootdir`을 기준으로 디렉터리가 생성되고, 그렇지 않으면 그대로 사용됩니다. 또한 경로에는 런타임에 확장되는 환경 변수가 포함될 수 있습니다. ([#2543](https://github.com/pytest-dev/pytest/issues/2543))
- 현재 실행 중인 테스트의 `nodeid`와 단계(`setup`, `call`, `teardown`)로 설정되는 `PYTEST_CURRENT_TEST` 환경 변수를 도입했습니다. 자세한 내용은 [문서](example/simple.md#pytest-current-test-env)를 참고하세요. ([#2583](https://github.com/pytest-dev/pytest/issues/2583))
- 테스트, 클래스 또는 모듈 수준별로 경고 필터를 덮어쓸 수 있는 `@pytest.mark.filterwarnings` 마크를 도입했습니다. 자세한 내용은 [문서](how-to/capture-warnings.md#filterwarnings)를 참고하세요. ([#2598](https://github.com/pytest-dev/pytest/issues/2598))
- `--last-failed`는 이제 테스트가 실패했다는 사실을 계속 기억하며, 다시 통과할 때만 잊습니다. 이로써 파일을 선택적으로 실행하고 테스트를 점진적으로 고쳐 가며 테스트 스위트를 쉽게 수정할 수 있습니다. ([#2621](https://github.com/pytest-dev/pytest/issues/2621))
- 수집이 성공적으로 끝난 후 플러그인이 터미널 보고에 메시지를 추가할 수 있게 해 주는 새로운 `pytest_report_collectionfinish` 훅입니다. ([#2622](https://github.com/pytest-dev/pytest/issues/2622))
- [**PEP 415**](https://peps.python.org/pep-0415/)의 `Exception.__suppress_context__` 지원을 추가했습니다. 이제 pytest가 `raise exception from None`을 잡으면 더 이상 테스트 보고에서 컨텍스트를 연쇄하지 않습니다. 이 동작은 이제 Python의 트레이스백 동작과 일치합니다. ([#2631](https://github.com/pytest-dev/pytest/issues/2631))
- `pytest.fail`, `pytest.skip`, `pytest.xfail`이 발생시키는 예외가 이제 BaseException의 서브클래스이므로, 일반 코드가 의도치 않게 잡기가 더 어려워졌습니다. ([#580](https://github.com/pytest-dev/pytest/issues/580))

### 버그 수정

- 원치 않는 대화형 `pdb`를 피하기 위해 `pytester.py.Testdir.popen()`에서 `stdin`을 닫힌 `PIPE`로 설정합니다 ([#2023](https://github.com/pytest-dev/pytest/issues/2023))
- `capsys` 캡처 모드를 사용할 때 `sys.std*` 스트림에 누락된 `encoding` 어트리뷰트를 추가했습니다. ([#2375](https://github.com/pytest-dev/pytest/issues/2375))
- `conftest.py` 파일에서 `colorama`를 임포트하면 Windows에서 터미널 색상이 검은색으로 바뀌던 문제를 수정했습니다. ([#2510](https://github.com/pytest-dev/pytest/issues/2510))
- 건너뛴 테스트의 요약을 보고할 때의 줄 번호를 수정했습니다. ([#2548](https://github.com/pytest-dev/pytest/issues/2548))
- capture: EncodedFile.name이 문자열이 되도록 보장합니다. ([#2555](https://github.com/pytest-dev/pytest/issues/2555))
- `--fixtures` 및 `--fixtures-per-test` 옵션이 이제 독스트링 안의 들여쓰기를 유지합니다. ([#2574](https://github.com/pytest-dev/pytest/issues/2574))
- doctest 줄 번호가 이제 올바르게 보고되어 [pytest-sugar#122](https://github.com/Frozenball/pytest-sugar/issues/122)가 수정되었습니다. ([#2610](https://github.com/pytest-dev/pytest/issues/2610))
- 픽스처 수집 순서의 비결정성을 수정했습니다. Python 2.6에 새로운 의존성(ordereddict)을 추가합니다. ([#920](https://github.com/pytest-dev/pytest/issues/920))

### 문서 개선

- `pytest_configure` 훅의 호출 순서를 명확히 했습니다. ([#2539](https://github.com/pytest-dev/pytest/issues/2539))
- `pytester` 플러그인으로 플러그인 코드를 테스트하는 것에 대한 문서를 확장했습니다. ([#971](https://github.com/pytest-dev/pytest/issues/971))

### 사소한/내부 변경 사항

- `--strict`가 경고가 아니라 등록되지 않은 마커만 다룬다는 점을 명확히 하도록 도움말 메시지를 업데이트했습니다. ([#2444](https://github.com/pytest-dev/pytest/issues/2444))
- 내부 코드 이동: python.py의 크기를 줄이기 위해 pytest.approx/pytest.raises의 코드를 각각의 파일로 옮겼습니다 ([#2489](https://github.com/pytest-dev/pytest/issues/2489))
- 함수의 목적을 더 잘 전달하도록 유틸리티 함수 `_pytest.compat._escape_strings`의 이름을 `_ascii_escaped`로 변경했습니다. ([#2533](https://github.com/pytest-dev/pytest/issues/2533))
- skip/skipif를 사용할 때 CollectError의 오류 메시지를 개선했습니다. ([#2546](https://github.com/pytest-dev/pytest/issues/2546))
- `yield` 테스트의 사용 중단 경고를 제너레이터당 한 번만 발생시킵니다. ([#2562](https://github.com/pytest-dev/pytest/issues/2562))
- 마지막 collected 줄에 이전 출력의 잔여물이 포함되지 않도록 보장합니다. ([#2571](https://github.com/pytest-dev/pytest/issues/2571))
- 모든 flake8 오류와 경고를 수정했습니다. ([#2581](https://github.com/pytest-dev/pytest/issues/2581))
- 코드에 자동 pep8 수정을 실행하는 `fix-lint` tox 환경을 추가했습니다. ([#2582](https://github.com/pytest-dev/pytest/issues/2582))
- 사용 중단으로 인한 회귀를 더 신속하게 잡아내기 위해 pytest 자체 테스트 스위트에서 경고를 오류로 바꿉니다. ([#2588](https://github.com/pytest-dev/pytest/issues/2588))
- CHANGELOG 항목에 여러 이슈 링크를 표시합니다. ([#2620](https://github.com/pytest-dev/pytest/issues/2620))

## pytest 3.1.3 (2017-07-03)

### 버그 수정

- Python 2에서 독스트링 안의 doctest에 대한 디코딩 오류를 수정했습니다. ([#2434](https://github.com/pytest-dev/pytest/issues/2434))
- 정리 중에 종료자가 발생시킨 예외는 이제 모든 종료자가 호출될 때까지 억제되며, 이후 최초의 예외가 다시 발생합니다. ([#2440](https://github.com/pytest-dev/pytest/issues/2440))
- 명령줄에 테스트를 지정할 때의 잘못된 “collected items” 보고를 수정했습니다. ([#2464](https://github.com/pytest-dev/pytest/issues/2464))
- 컨텍스트 관리자 형태의 `deprecated_call`은 이제 같은 경고가 이미 발생했더라도 사용 중단 경고를 캡처합니다. 또한 `deprecated_call`은 항상 같은 오류 메시지를 생성합니다(이전에는 컨텍스트 관리자 모드와 함수 호출 모드에서 서로 다른 메시지를 생성했습니다). ([#2469](https://github.com/pytest-dev/pytest/issues/2469))
- pytest가 수집한 경로의 앞에 `/` 문자가 세 개 붙을 수 있던 문제를 수정했습니다. ([#2475](https://github.com/pytest-dev/pytest/issues/2475))
- 재귀 트레이스백의 시작을 감지하려 할 때 발생하던 내부 오류를 수정했습니다. ([#2486](https://github.com/pytest-dev/pytest/issues/2486))

### 문서 개선

- 어떤 훅에서 None이 아닌 첫 결과 이후 호출이 중지되는지 명시적으로 기술했습니다. ([#2493](https://github.com/pytest-dev/pytest/issues/2493))

### 사소한/내부 변경 사항

- 벤더링된 패키지를 업데이트하는 invoke 작업을 만들었습니다. ([#2474](https://github.com/pytest-dev/pytest/issues/2474))
- LICENSE, README.rst, 문서의 저작권 날짜를 업데이트했습니다. ([#2499](https://github.com/pytest-dev/pytest/issues/2499))

## pytest 3.1.2 (2017-06-08)

### 버그 수정

- `pytest_addoption`을 통해 추가된 필수 옵션을 전달하지 않아도 이제 –help를 사용할 수 있습니다. (#1999)
- 단언문 재작성에서 `python_files`를 존중합니다. (#2121)
- 트레이스백의 프레임에 비교할 수 없는 객체(`numpy` 배열 등)가 포함되어 있을 때의 재귀 오류 감지를 수정했습니다. (#2459)
- 메시지에 비 ascii 유니코드가 포함된 경우에만 내부 pytest 경고 플러그인이 `UnicodeWarning`을 발생시킵니다(Python 2 전용). (#2463)
- Pytest의 `FDCapture`로 인해 Python 3.6의 `WindowsConsoleIO`가 깨지는 문제에 대한 우회 방법을 추가했습니다. `colorama`처럼 콘솔 핸들을 사용하는 다른 코드는 여전히 똑같은 문제의 영향을 받을 수 있으며 추가적인 우회 방법/수정이 필요할 수 있습니다. (#2467)

### 문서 개선

- `pluggy` 객체에 대한 내부 API 링크를 수정했습니다. (#2331)
- `pytest.xfail`이 호출 지점에서 테스트 실행을 중지한다는 점을 명확히 하고, `skipping` 문서의 전반적인 흐름을 개선했습니다. (#810)

## pytest 3.1.1 (2017-05-30)

### 버그 수정

- pytest 경고 캡처가 더 이상 기존 경고 필터를 재정의하지 않습니다. 이전 동작은 모든 필터를 재정의하여, 필요에 맞게 경고 필터를 설정하는 테스트 스위트에서 회귀를 일으켰습니다. 이로 인한 부작용으로 `DeprecationWarning`과 `PendingDeprecationWarning`이 더 이상 기본적으로 표시되지 않는다는 점에 유의하세요. (#2430)
- doctest 텍스트 파일의 비 ascii 내용과 관련된 문제를 수정했습니다. (#2434)
- Python 2에서 유니코드 경고의 인코딩 오류를 수정했습니다. (#2436)
- `pytest.deprecated_call`이 이제 컨텍스트 관리자 형태에서 `PendingDeprecationWarning`을 캡처합니다. (#2441)

### 문서 개선

- 변경 이력 관리를 위해 towncrier를 추가했습니다. (#2390)

## 3.1.0 (2017-05-22)

### 새 기능

- `pytest-warnings` 플러그인이 코어에 통합되어, 이제 `pytest`가 자동으로 경고를 캡처하고 테스트 세션 끝에 표시합니다.

  경고

  이 기능은 경고를 직접 적용하고 처리하는 테스트 스위트를 방해할 수 있으며, `pytest.ini`에서 비활성화할 수 있습니다:

  ```ini
  [pytest]
  addopts = -p no:warnings
  ```

  자세한 내용은 [경고 문서 페이지](how-to/capture-warnings.md)를 참고하세요.

  풀 리퀘스트를 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- JUnit XML 보고서의 루트 `<testsuite>` 이름을 지정하는 `junit_suite_name` ini 옵션을 추가했습니다 ([#533](https://github.com/pytest-dev/pytest/issues/533)).
- doctest 파일에 사용할 인코딩을 지정하는 ini 옵션 `doctest_encoding`을 추가했습니다. 풀 리퀘스트를 제공한 [@wheerd](https://github.com/sponsors/wheerd)님께 감사드립니다 ([#2101](https://github.com/pytest-dev/pytest/pull/2101)).
- `pytest.warns`가 이제 클래스 동등성이 아니라 서브클래스 관계를 검사합니다. 풀 리퀘스트를 제공한 [@lesteve](https://github.com/sponsors/lesteve)님께 감사드립니다 ([#2166](https://github.com/pytest-dev/pytest/pull/2166))
- `pytest.raises`가 이제 `match` 키워드 인수를 통해 오류 메시지가 텍스트 또는 정규식과 매칭되는지 단언합니다. 풀 리퀘스트를 제공한 [@Kriechi](https://github.com/sponsors/Kriechi)님께 감사드립니다.
- `pytest.param`을 사용하여 마크 및 테스트 ID와 함께 테스트 매개변수 집합을 선언할 수 있습니다. 풀 리퀘스트를 제공한 [@RonnyPfannschmidt](https://github.com/sponsors/RonnyPfannschmidt)님께 감사드립니다.

### 변경 사항

- pytest 4.0에서 preloadconfig를 제거할 준비를 하기 위해 pytest_namespace 훅의 모든 내부 사용을 제거했습니다. 풀 리퀘스트를 제공한 [@RonnyPfannschmidt](https://github.com/sponsors/RonnyPfannschmidt)님께 감사드립니다.
- 매개변수화된 테스트에서 콜러블 ids가 예외를 발생시키면 이제 pytest가 경고합니다. 풀 리퀘스트를 제공한 [@fogo](https://github.com/sponsors/fogo)님께 감사드립니다.
- 이제 클래스 본문에서 `__test__` 어트리뷰트를 `False`로 설정하여 테스트 클래스가 수집되지 않도록 할 수 있습니다 ([#2007](https://github.com/pytest-dev/pytest/issues/2007)). 보고해 주신 [@syre](https://github.com/sponsors/syre)님과 풀 리퀘스트를 제공한 [@lwm](https://github.com/sponsors/lwm)님께 감사드립니다.
- Junitxml 스키마를 준수하는 보고서를 생성하도록 junitxml.py를 변경했습니다. 같은 테스트가 호출에서 실패한 다음 정리 단계에서 오류를 내면, testcase 요소를 둘로 나누어 하나에는 오류를, 다른 하나에는 실패를 담습니다. ([#2228](https://github.com/pytest-dev/pytest/issues/2228)) 풀 리퀘스트를 제공한 [@kkoukiou](https://github.com/sponsors/kkoukiou)님께 감사드립니다.
- `url` 어트리뷰트가 있는 테스트 케이스 보고는 이제 이를 junitxml에 올바르게 기록합니다. 풀 리퀘스트를 제공한 [@fushi](https://github.com/sponsors/fushi)님께 감사드립니다 ([#1874](https://github.com/pytest-dev/pytest/pull/1874)).
- verbosity=1일 때 딕셔너리 비교 출력에서 공통 항목을 제거합니다. 또한 verbosity < 2이면 pytest가 모든 단언 메시지를 잘라낸다는 점을 더 명확히 하도록 잘라내기 메시지를 업데이트했습니다 ([#1512](https://github.com/pytest-dev/pytest/issues/1512)). 풀 리퀘스트를 제공한 [@mattduck](https://github.com/sponsors/mattduck)님께 감사드립니다
- `--pdbcls`가 더 이상 `--pdb`를 암시하지 않습니다. 이로써 `pytest.ini`에서 `addopts=--pdbcls=module.SomeClass`를 사용할 수 있습니다. 풀 리퀘스트를 제공한 [@davidszotten](https://github.com/sponsors/davidszotten)님께 감사드립니다 ([#1952](https://github.com/pytest-dev/pytest/pull/1952)).
- [#2013](https://github.com/pytest-dev/pytest/issues/2013) 수정: RecordedWarning을 `namedtuple`로 바꾸어, 부적절한 수정을 막으면서 이해하기 쉬운 repr을 제공합니다.
- [#2208](https://github.com/pytest-dev/pytest/issues/2208) 수정: `_pytest.compat.get_real_func`에 반복 횟수 제한을 보장합니다. 보고하고 풀 리퀘스트를 제공한 [@RonnyPfannschmidt](https://github.com/sponsors/RonnyPfannschmidt)님께 감사드립니다.
- 훅이 이제 설치된 플러그인을 로드한 직후가 아니라 수집이 완료된 후에 검증됩니다. 이로써 `pytest_plugins` 특수 변수를 사용하는 경우처럼 수집 중에 로드되는 플러그인을 위한 훅을 쉽게 작성할 수 있습니다 ([#1821](https://github.com/pytest-dev/pytest/issues/1821)). 풀 리퀘스트를 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- `pytest_make_parametrize_id()` 훅이 추가 매개변수로 `argname`을 받도록 수정했습니다. 풀 리퀘스트를 제공한 [@unsignedint](https://github.com/sponsors/unsignedint)님께 감사드립니다.
- 기본 `norecursedirs` 설정에 `venv`를 추가했습니다. 풀 리퀘스트를 제공한 [@The-Compiler](https://github.com/sponsors/The-Compiler)님께 감사드립니다.
- `PluginManager.import_plugin`이 이제 Python 2에서 유니코드 플러그인 이름을 받습니다. 풀 리퀘스트를 제공한 [@reutsharabani](https://github.com/sponsors/reutsharabani)님께 감사드립니다.
- [#2308](https://github.com/pytest-dev/pytest/issues/2308) 수정: `--lf`와 `--ff`를 모두 사용하면 마지막으로 실패한 테스트만 실행됩니다. 풀 리퀘스트를 제공한 [@ojii](https://github.com/sponsors/ojii)님께 감사드립니다.
- 문서의 마이너/패치 수준 버전 번호를 플레이스홀더로 교체했습니다. 이로써 여러 기여자가 서로 다른 플랫폼에서 문서를 다시 생성할 때 생기는 변경 노이즈가 크게 줄어듭니다. 풀 리퀘스트를 제공한 [@RonnyPfannschmidt](https://github.com/sponsors/RonnyPfannschmidt)님께 감사드립니다.
- [#2391](https://github.com/pytest-dev/pytest/issues/2391) 수정: 모든 플러그인 모듈에서 pytest_plugins를 고려합니다. 풀 리퀘스트를 제공한 [@RonnyPfannschmidt](https://github.com/sponsors/RonnyPfannschmidt)님께 감사드립니다.

### 버그 수정

- python 3에서 `capsys` 픽스처를 사용할 때 `sys.stdout.buffer` / `sys.stderr.buffer`에서 발생하던 `AttributeError`를 수정했습니다. ([#1407](https://github.com/pytest-dev/pytest/issues/1407)). [@asottile](https://github.com/sponsors/asottile)님께 감사드립니다.
- capture.py의 `DontReadFromInput` 클래스가 `fileno` 메서드에서 ValueError 대신 `io.UnsupportedOperation` 오류를 던지도록 변경했습니다 ([#2276](https://github.com/pytest-dev/pytest/issues/2276)). 풀 리퀘스트를 제공한 [@metasyn](https://github.com/sponsors/metasyn)님과 [@vlad-dragos](https://github.com/sponsors/vlad-dragos)님께 감사드립니다.
- 모듈을 임포트하는 동안 예외 메시지에 비 ascii 문자가 포함되어 있을 때의 예외 서식을 수정했습니다 ([#2336](https://github.com/pytest-dev/pytest/issues/2336)). 보고해 주신 [@fabioz](https://github.com/sponsors/fabioz)님과 풀 리퀘스트를 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- 이슈 ([#1937](https://github.com/pytest-dev/pytest/issues/1937))과 관련된 문서를 추가했습니다. 풀 리퀘스트를 제공한 [@skylarjhdownes](https://github.com/sponsors/skylarjhdownes)님께 감사드립니다.
- 모든 파일 확장자의 파일을 Python 모듈로 수집할 수 있도록 했습니다 ([#2369](https://github.com/pytest-dev/pytest/issues/2369)). 풀 리퀘스트를 제공한 [@Kodiologist](https://github.com/sponsors/Kodiologist)님께 감사드립니다.
- 잘못된 인수로 “parametrize” 함수를 수집할 때 올바른 오류 메시지를 표시합니다 ([#2383](https://github.com/pytest-dev/pytest/issues/2383)). 보고해 주신 [@The-Compiler](https://github.com/sponsors/The-Compiler)님과 풀 리퀘스트를 제공한 [@robin0371](https://github.com/sponsors/robin0371)님께 감사드립니다.

## 3.0.7 (2017-03-14)

- 임포트에 실패할 때 모듈이 다른 모듈을 조용히 폐기하여 단언문 재작성이 깨지던 문제를 수정했습니다. 특히 `anydbm` 모듈 임포트가 수정되었습니다. ([#2248](https://github.com/pytest-dev/pytest/issues/2248)). 풀 리퀘스트를 제공한 [@pfhayes](https://github.com/sponsors/pfhayes)님께 감사드립니다.
- junitxml: XML 보고서에서 testcase 요소마다 system-out 태그가 두 번 나타나던 문제를 수정했습니다. 풀 리퀘스트를 제공한 [@kkoukiou](https://github.com/sponsors/kkoukiou)님께 감사드립니다.
- 회귀를 수정하여, `--pdb`로 실행하면 이제 pytest가 unittest를 올바르게 건너뜁니다 ([#2137](https://github.com/pytest-dev/pytest/issues/2137)). 보고해 주신 [@gst](https://github.com/sponsors/gst)님과 풀 리퀘스트를 제공한 [@mbyt](https://github.com/sponsors/mbyt)님께 감사드립니다.
- Python 테스트 수집 중에 디스크립터(예: 프로퍼티)에서 발생한 예외를 무시합니다 ([#2234](https://github.com/pytest-dev/pytest/issues/2234)). [@bluetech](https://github.com/sponsors/bluetech)님께 감사드립니다.
- `--override-ini`가 이제 `python_files` 같은 일부 기본적인 옵션을 올바르게 재정의합니다 ([#2238](https://github.com/pytest-dev/pytest/issues/2238)). 보고해 주신 [@sirex](https://github.com/sponsors/sirex)님과 풀 리퀘스트를 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- [**PEP 479**](https://peps.python.org/pep-0479/)에 따라 코드에서 제너레이터를 끝내는 데 사용하던 `raise StopIteration`을 단순한 `returns`로 교체했습니다 ([#2160](https://github.com/pytest-dev/pytest/issues/2160)). 풀 리퀘스트를 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- 테스트 안에서 출력할 수 없는 `AssertionError`가 발생할 때의 내부 오류를 수정했습니다. 풀 리퀘스트를 제공한 [@omerhadari](https://github.com/sponsors/omerhadari)님께 감사드립니다.
- skipping 플러그인이 이제 사용자 정의 수집기가 생성한 테스트 항목에서도 동작합니다 ([#2231](https://github.com/pytest-dev/pytest/issues/2231)). [@vidartf](https://github.com/sponsors/vidartf)님께 감사드립니다.
- .ini 파일이 없을 때 콘솔 출력의 끝에 붙던 공백을 수정했습니다 ([#2281](https://github.com/pytest-dev/pytest/issues/2281)). 풀 리퀘스트를 제공한 [@fbjorn](https://github.com/sponsors/fbjorn)님께 감사드립니다.
- 조건 없는 `xfail` 마커가 더 이상 기반 테스트 항목이 `PyobjMixin`의 인스턴스라는 점에 의존하지 않으므로, 내장 파이썬 테스트 수집기가 수집하지 않은 테스트에도 적용할 수 있습니다. 풀 리퀘스트를 제공한 [@barneygale](https://github.com/sponsors/barneygale)님께 감사드립니다.

## 3.0.6 (2017-01-22)

- pytest가 더 이상 자체 동작에서 `PendingDeprecationWarning`을 생성하지 않습니다. 이는 버전 `3.0.5`에서 실수로 도입된 것이었습니다 ([#2118](https://github.com/pytest-dev/pytest/issues/2118)). 보고해 주신 [@nicoddemus](https://github.com/sponsors/nicoddemus)님과 풀 리퀘스트를 제공한 [@RonnyPfannschmidt](https://github.com/sponsors/RonnyPfannschmidt)님께 감사드립니다.
- pytest가 더 이상 코루틴 함수를 yield 테스트로 인식하지 않습니다 ([#2129](https://github.com/pytest-dev/pytest/issues/2129)). 풀 리퀘스트를 제공한 [@malinoff](https://github.com/sponsors/malinoff)님께 감사드립니다.
- `PYTEST_PLUGINS` 환경 변수로 로드된 플러그인이 이제 자동으로 단언문 재작성 대상으로 고려됩니다 ([#2185](https://github.com/pytest-dev/pytest/issues/2185)). 풀 리퀘스트를 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- pytest.warns가 실패할 때의 오류 메시지를 개선했습니다 ([#2150](https://github.com/pytest-dev/pytest/issues/2150)). 기대한 경고의 타입과 잡힌 경고의 목록이 오류 메시지에 추가됩니다. 풀 리퀘스트를 제공한 [@lesteve](https://github.com/sponsors/lesteve)님께 감사드립니다.
- `zope.interface`의 최신 버전에서 올바르게 동작하도록 `pytester` 내부 플러그인을 수정했습니다 ([#1989](https://github.com/pytest-dev/pytest/issues/1989)). 풀 리퀘스트를 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- `pytester` 플러그인의 assert 문이 다시 단언문 재작성의 이점을 누립니다 ([#1920](https://github.com/pytest-dev/pytest/issues/1920)). 보고해 주신 [@RonnyPfannschmidt](https://github.com/sponsors/RonnyPfannschmidt)님과 풀 리퀘스트를 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- ini 설정 파일이 있는 하위 디렉터리의 테스트를 `test_foo.py::test_bar`처럼 콜론으로 지정하면 이제 올바른 ini 파일을 사용합니다 ([#2148](https://github.com/pytest-dev/pytest/issues/2148)). [@pelme](https://github.com/sponsors/pelme)님께 감사드립니다.
- 의존하는 pytest 터미널 출력이 없으면 `testdir.runpytest().assert_outcomes()`를 명시적으로 실패시킵니다. 풀 리퀘스트를 제공한 [@eli-b](https://github.com/sponsors/eli-b)님께 감사드립니다.

## 3.0.5 (2016-12-05)

- `-o/--override-ini`에 `option=value`를 올바르게 전달하지 않으면 경고를 추가합니다 ([#2105](https://github.com/pytest-dev/pytest/issues/2105)). 도움말 문서도 개선했습니다. 보고해 주신 [@mbukatov](https://github.com/sponsors/mbukatov)님과 풀 리퀘스트를 제공한 [@lwm](https://github.com/sponsors/lwm)님께 감사드립니다.
- 이제 `--confcutdir`과 `--junit-xml`이 각각 디렉터리와 파일 이름인지 올바르게 검증됩니다 ([#2089](https://github.com/pytest-dev/pytest/issues/2089) 및 [#2078](https://github.com/pytest-dev/pytest/issues/2078)). 풀 리퀘스트를 제공한 [@lwm](https://github.com/sponsors/lwm)님께 감사드립니다.
- `__init__.py`가 누락되었을 가능성을 알려 주는 힌트를 오류 메시지에 추가했습니다 ([#478](https://github.com/pytest-dev/pytest/issues/478)). [@DuncanBetts](https://github.com/sponsors/DuncanBetts)님께 감사드립니다.
- 픽스처 종료가 언제 일어나는지 문서에서 더 정확하게 설명합니다 ([#687](https://github.com/pytest-dev/pytest/issues/687)). [@DuncanBetts](https://github.com/sponsors/DuncanBetts)님께 감사드립니다.
- intersphinx 참조를 사용할 수 있도록 `recwarn.rst`에 `:ref:` 대상을 제공합니다. 보고해 주신 [@dupuy](https://github.com/sponsors/dupuy)님과 풀 리퀘스트를 제공한 [@lwm](https://github.com/sponsors/lwm)님께 감사드립니다.
- Python 2에서는 `pytest.approx`의 문자열 표현에 단순한 `+-` ASCII 문자열을 사용합니다(예: `"4 +- 4.0e-06"`). pytest 내부의 여러 컨텍스트와 표현에서 해당 기호를 처리하는 것은 깨지기 쉬우며 [#2111](https://github.com/pytest-dev/pytest/issues/2111)과 같은 버그로 이어질 수 있기 때문입니다. Python 3에서는 표현에 여전히 `±`를 사용합니다(예: `4 ± 4.0e-06`). 보고해 주신 [@kerrick-lyft](https://github.com/sponsors/kerrick-lyft)님과 풀 리퀘스트를 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- `item.Function`, `item.Module` 등을 사용하면 이제 사용 중단 경고가 발생합니다. 대신 `pytest.Function`, `pytest.Module` 등을 사용하세요 ([#2034](https://github.com/pytest-dev/pytest/issues/2034)). 풀 리퀘스트를 제공한 [@nmundar](https://github.com/sponsors/nmundar)님께 감사드립니다.
- 복소수와 함께 `approx`를 사용할 때의 오류 메시지를 수정했습니다 ([#2082](https://github.com/pytest-dev/pytest/issues/2082)). 보고해 주신 [@adler-j](https://github.com/sponsors/adler-j)님과 풀 리퀘스트를 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- `pytest_plugins` 메커니즘에 의해 두 번 이상 임포트된 모듈에 대해 단언문 재작성 훅이 내던 거짓 양성 경고를 수정했습니다. 풀 리퀘스트를 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- 하위 디렉터리에 있는 `conftest.py` 파일의 훅이 다른 디렉터리에서 잘못 호출될 수 있게 하던 내부 캐시를 제거했습니다 ([#2016](https://github.com/pytest-dev/pytest/issues/2016)). 보고해 주신 [@d-b-w](https://github.com/sponsors/d-b-w)님과 풀 리퀘스트를 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- 이전 Python 3 버전을 지원하기 위한 내부 코드를 제거했습니다. 이 코드는 pytest가 표현식을 평가할 때(예를 들어 `pytest.mark.skipif`에 조건을 문자열로 전달할 때) `sys.modules`에 `None`을 남기는 부작용을 일으켰습니다 ([#2103](https://github.com/pytest-dev/pytest/issues/2103)). 보고해 주신 [@jaraco](https://github.com/sponsors/jaraco)님과 풀 리퀘스트를 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- 일치하는 .py 파일이 없는 .pyc 파일을 문제없이 처리합니다 ([#2038](https://github.com/pytest-dev/pytest/issues/2038)). [@nedbat](https://github.com/sponsors/nedbat)님께 감사드립니다.

## 3.0.4 (2016-11-09)

- 테스트 모듈을 수집할 때의 임포트 오류가 이제 전체 트레이스백을 표시합니다 ([#1976](https://github.com/pytest-dev/pytest/issues/1976)). 보고해 주신 [@cwitty](https://github.com/sponsors/cwitty)님과 풀 리퀘스트를 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- 두 개 이상의 `metavar` 프로퍼티가 있는 사용자 정의 옵션에 대한 혼란스러운 명령줄 도움말 메시지를 수정했습니다 ([#2004](https://github.com/pytest-dev/pytest/issues/2004)). 보고해 주신 [@okulynyak](https://github.com/sponsors/okulynyak)님과 [@davehunt](https://github.com/sponsors/davehunt)님, 풀 리퀘스트를 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- 플러그인을 로드할 때 비 ascii 메시지가 포함된 임포트 오류가 이제 Python 2에서 올바르게 처리됩니다 ([#1998](https://github.com/pytest-dev/pytest/issues/1998)). 풀 리퀘스트를 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- `pytest.raises`를 컨텍스트 관리자 형태로 사용할 때의 순환 참조를 수정했습니다 ([#1965](https://github.com/pytest-dev/pytest/issues/1965)). 또한 이 수정의 결과로, 컨텍스트 관리자와 함수 호출 사용 방식 모두에서 `sys.exc_info()`가 비어 있게 됩니다. 이전에는 기대한 예외가 발생한 경우에도 `sys.exc_info`에 컨텍스트 관리자가 잡은 예외가 들어 있었습니다. 보고하고 풀 리퀘스트를 제공한 [@MSeifert04](https://github.com/sponsors/MSeifert04)님께 감사드립니다.
- 재작성되었지만 나중에 `pytest.register_assert_rewrite`에 의해 명시적으로, 또는 플러그인으로서 암묵적으로 표시된 모듈에 대해 단언문 재작성 훅이 내던 거짓 양성 경고를 수정했습니다 ([#2005](https://github.com/pytest-dev/pytest/issues/2005)). 보고해 주신 [@RonnyPfannschmidt](https://github.com/sponsors/RonnyPfannschmidt)님과 풀 리퀘스트를 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- 테스트가 실패하면 정리 단계의 출력을 보고합니다 ([#442](https://github.com/pytest-dev/pytest/issues/442)). 풀 리퀘스트를 제공한 [@matclab](https://github.com/sponsors/matclab)님께 감사드립니다.
- 생성된 xUnit XML의 정리 단계 오류 메시지를 수정했습니다. 풀 리퀘스트를 제공한 [@gdyuldin](https://github.com/sponsors/gdyuldin)님께 감사드립니다.
- `multiprocessing` 작업의 예외를 올바르게 처리합니다 ([#1984](https://github.com/pytest-dev/pytest/issues/1984)). 보고해 주신 [@adborden](https://github.com/sponsors/adborden)님과 풀 리퀘스트를 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- 테스트가 완료된 후 unittest TestCase 객체를 정리합니다 ([#1649](https://github.com/pytest-dev/pytest/issues/1649)). 보고하고 풀 리퀘스트를 제공한 [@d-b-w](https://github.com/sponsors/d-b-w)님께 감사드립니다.

## 3.0.3 (2016-09-28)

- `parametrize`의 `ids` 인수가 Python 2에서 다시 `unicode` 문자열을 받습니다 ([#1905](https://github.com/pytest-dev/pytest/issues/1905)). 보고해 주신 [@philpep](https://github.com/sponsors/philpep)님과 풀 리퀘스트를 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- 이제 개발 모드(`pip install -e`)의 플러그인에 대해서도 단언문이 재작성됩니다 ([#1934](https://github.com/pytest-dev/pytest/issues/1934)). 풀 리퀘스트를 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- Jython 프로젝트의 pkg_resources 임포트 오류를 수정했습니다 ([#1853](https://github.com/pytest-dev/pytest/issues/1853)). 풀 리퀘스트를 제공한 [@raquelalegre](https://github.com/sponsors/raquelalegre)님께 감사드립니다.
- Python 3에서 발생하던 `AttributeError: 'Module' object has no attribute '_obj'` 예외를 없앴습니다 ([#1944](https://github.com/pytest-dev/pytest/issues/1944)). 풀 리퀘스트를 제공한 [@axil](https://github.com/sponsors/axil)님께 감사드립니다.
- `@fixture` 선언 또는 `MetaFunc.parametrize()` 호출에 전달된 잘못된 스코프 값을 설명합니다.
- 이 버전은 플러그인의 `VersionConflict` 오류를 올바르게 처리하는 `pluggy-0.4.0`을 포함합니다 ([#704](https://github.com/pytest-dev/pytest/issues/704)). 풀 리퀘스트를 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.

## 3.0.2 (2016-09-01)

- `pytest.mark.parametrize`에 문자열이 아닌 id를 전달할 때의 오류 메시지를 개선했습니다 ([#1857](https://github.com/pytest-dev/pytest/issues/1857)). 보고해 주신 [@okken](https://github.com/sponsors/okken)님과 풀 리퀘스트를 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- stdin 스텁 클래스 `pytest.capture.DontReadFromInput`에 `buffer` 어트리뷰트를 추가했습니다. 풀 리퀘스트를 제공한 [@joguSD](https://github.com/sponsors/joguSD)님께 감사드립니다.
- 유니코드가 포함된 문자열 비교가 실패했을 때 발생하던 `UnicodeEncodeError`를 수정했습니다. ([#1864](https://github.com/pytest-dev/pytest/issues/1864)) 풀 리퀘스트를 제공한 [@AiOO](https://github.com/sponsors/AiOO)님께 감사드립니다.
- 모듈을 단언문 재작성 대상으로 고려할 때, `pytest_plugins`가 (문자열 시퀀스가 아니라) 문자열로 정의되어 있어도 이제 올바르게 처리됩니다. 이 버그로 인해, 테스트 스위트가 `pytest_plugins`를 사용하여 내부 플러그인을 로드하면 필요 이상으로 훨씬 많은 모듈이 재작성되었습니다 ([#1888](https://github.com/pytest-dev/pytest/issues/1888)). 보고해 주신 [@jaraco](https://github.com/sponsors/jaraco)님과 풀 리퀘스트를 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다 ([#1891](https://github.com/pytest-dev/pytest/pull/1891)).
- `--pdb`를 활성화하고 `unittest.TestCase` 서브클래스의 테스트를 실행할 때 tearDown과 정리 함수를 호출하지 않습니다. 이로써 tearDown 메커니즘에 중요한 로직이 있는 모든 애플리케이션에서 올바른 사후 디버깅이 가능해집니다 ([#1890](https://github.com/pytest-dev/pytest/issues/1890)). 풀 리퀘스트를 제공한 [@mbyt](https://github.com/sponsors/mbyt)님께 감사드립니다.
- 내부 doctest 플러그인에서 사용 중단된 `getfuncargvalue` 메서드를 사용하던 것을 수정했습니다. 보고해 주신 [@ViviCoder](https://github.com/sponsors/ViviCoder)님께 감사드립니다 ([#1898](https://github.com/pytest-dev/pytest/issues/1898)).

## 3.0.1 (2016-08-23)

- 모듈 수준에서 `importorskip`을 사용할 때의 회귀를 수정했습니다 ([#1822](https://github.com/pytest-dev/pytest/issues/1822)). 보고해 주신 [@jaraco](https://github.com/sponsors/jaraco)님과 [@The-Compiler](https://github.com/sponsors/The-Compiler)님, 풀 리퀘스트를 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- 같은 호출에서 세션 픽스처가 일반 매개변수와 함께 사용될 때의 매개변수화 스코프를 수정했습니다 ([#1832](https://github.com/pytest-dev/pytest/issues/1832)). 보고해 주신 [@The-Compiler](https://github.com/sponsors/The-Compiler)님, 풀 리퀘스트를 제공한 [@Kingdread](https://github.com/sponsors/Kingdread)님과 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- 빈 `ids` 인수를 사용하여 테스트나 픽스처를 매개변수화할 때 발생하던 내부 오류를 수정했습니다 ([#1849](https://github.com/pytest-dev/pytest/issues/1849)). 보고해 주신 [@OPpuolitaival](https://github.com/sponsors/OPpuolitaival)님과 풀 리퀘스트를 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- zip 파일에 포함된 `pytest`를 실행할 때 발생하던 로더 오류를 수정했습니다. 풀 리퀘스트를 제공한 [@mbachry](https://github.com/sponsors/mbachry)님께 감사드립니다.

## 3.0.0 (2016-08-18)

**호환되지 않는 변경**

이 릴리스에는 오래전에 사용 중단된 기능을 제거하거나, 기존 동작을 덜 뜻밖이고 더 유용하게 바꾸려는 의도로 여러 호환되지 않는 변경이 이루어졌습니다.

- 재해석(reinterpretation) 모드가 이제 제거되었습니다. plain 모드와 rewrite 모드만 사용할 수 있으며, 따라서 `--assert=reinterp` 옵션을 더 이상 사용할 수 없습니다. 이는 또한 플러그인이나 `conftest.py`에서 임포트한 파일이 기본적으로 개선된 단언문의 이점을 누리지 못한다는 뜻이므로, 이러한 파일에 대해 단언문 재작성을 명시적으로 켜려면 `pytest.register_assert_rewrite()`를 사용해야 합니다. 풀 리퀘스트를 제공한 [@flub](https://github.com/sponsors/flub)님께 감사드립니다.
- 다음과 같은 사용 중단된 명령줄 옵션이 제거되었습니다:

  - `--genscript`: 더 이상 지원되지 않습니다;
  - `--no-assert`: 대신 `--assert=plain`을 사용하세요;
  - `--nomagic`: 대신 `--assert=plain`을 사용하세요;
  - `--report`: 대신 `-r`을 사용하세요;

  풀 리퀘스트를 제공한 [@RedBeardCode](https://github.com/sponsors/RedBeardCode)님께 감사드립니다 ([#1664](https://github.com/pytest-dev/pytest/pull/1664)).
- 플러그인의 ImportError가 이제 pytest 경고를 발생시키는 대신 치명적인 오류가 됩니다 ([#1479](https://github.com/pytest-dev/pytest/issues/1479)). 풀 리퀘스트를 제공한 [@The-Compiler](https://github.com/sponsors/The-Compiler)님께 감사드립니다.
- 3.3 미만의 Python 3 버전에 대한 지원 코드를 제거했습니다 ([#1627](https://github.com/pytest-dev/pytest/pull/1627)).
- 모든 `py.test-X*` 엔트리 포인트를 제거했습니다. 버전 접미사가 붙은 이 엔트리 포인트는 문서화된 적이 없으며 virtualenv 이전 시대의 잔재입니다. 이 엔트리 포인트는 휠에서 깨진 엔트리 포인트를 만들기도 했으므로, 이를 제거하면 사용자의 혼란을 일으키는 원인도 제거됩니다 ([#1632](https://github.com/pytest-dev/pytest/issues/1632)). 풀 리퀘스트를 제공한 [@obestwalter](https://github.com/sponsors/obestwalter)님께 감사드립니다.
- `pytest.skip()`은 이제 원래 의도(테스트 함수 안에서 명령형으로 테스트를 건너뛰는 것)와 달리 테스트 함수의 데코레이터로 사용되면 오류를 발생시킵니다. 이전에는 이렇게 사용하면 모듈 전체를 건너뛰었습니다 ([#607](https://github.com/pytest-dev/pytest/issues/607)). 완전한 풀 리퀘스트를 제공한 [@omarkohl](https://github.com/sponsors/omarkohl)님께 감사드립니다 ([#1519](https://github.com/pytest-dev/pytest/pull/1519)).
- 수집 오류가 발생하면 테스트를 종료합니다. 설문 조사에 따르면 대부분의 사용자가 수집 오류를 보자마자 어차피 CTRL-C를 누르므로, pytest가 이를 기본 동작으로 삼는 편이 낫습니다 ([#1421](https://github.com/pytest-dev/pytest/issues/1421)). 이전 동작을 복원하는 `--continue-on-collection-errors` 옵션이 추가되었습니다. 완전한 풀 리퀘스트를 제공한 [@olegpidsadnyi](https://github.com/sponsors/olegpidsadnyi)님과 [@omarkohl](https://github.com/sponsors/omarkohl)님께 감사드립니다 ([#1628](https://github.com/pytest-dev/pytest/pull/1628)).
- 내장 `pdb` 모듈과의 충돌을 피하기 위해 pytest의 `pdb` 모듈(플러그인) 이름을 `debugging`으로 변경했습니다.
- 예를 들어 `request.getfixturevalue`를 사용하여 런타임에 매개변수화된 픽스처를 요청하면 도움이 되는 실패 메시지를 발생시킵니다. 이전에는 이러한 매개변수가 아예 정의되지 않았으므로, `@pytest.fixture(params=[0, 1, 2])`와 같은 데코레이터가 적용된 픽스처가 한 번만 실행되었습니다 ([#460](https://github.com/pytest-dev/pytest/pull/460)). 버그를 보고해 주신 [@nikratio](https://github.com/sponsors/nikratio)님과 풀 리퀘스트를 제공한 [@RedBeardCode](https://github.com/sponsors/RedBeardCode)님과 [@tomviner](https://github.com/sponsors/tomviner)님께 감사드립니다.
- `monkeypatch` 픽스처와 충돌하지 않도록 `_pytest.monkeypatch.monkeypatch` 클래스의 이름이 `_pytest.monkeypatch.MonkeyPatch`로 변경되었습니다.
- `--exitfirst / -x`는 이제 뒤에 오는 `--maxfail=N`으로 재정의할 수 있으며, 단지 `--maxfail=1`의 동의어입니다.

**새 기능**

- unittest 스타일 클래스를 포함한 클래스의 메서드에서 nose 스타일 `__test__` 어트리뷰트를 지원합니다. `False`로 설정하면 테스트가 수집되지 않습니다.
- doctest가 실행되는 네임스페이스에 이름을 주입하는 새로운 `doctest_namespace` 픽스처입니다. 완전한 풀 리퀘스트를 제공한 [@milliams](https://github.com/sponsors/milliams)님께 감사드립니다 ([#1428](https://github.com/pytest-dev/pytest/pull/1428)).
- (실패하는) doctest를 실행할 때 diff의 출력 형식을 변경하는 새로운 `--doctest-report` 옵션을 사용할 수 있습니다([#1749](https://github.com/pytest-dev/pytest/issues/1749) 구현). 풀 리퀘스트를 제공한 [@hartym](https://github.com/sponsors/hartym)님께 감사드립니다.
- 픽스처에 사용자 정의 이름을 지정할 수 있는 `pytest.fixture` 데코레이터의 새로운 `name` 인수입니다(함수 인수가 픽스처를 가리는 문제를 해결하기 위한 것입니다). 완전한 풀 리퀘스트를 제공한 [@novas0x2a](https://github.com/sponsors/novas0x2a)님께 감사드립니다 ([#1444](https://github.com/pytest-dev/pytest/pull/1444)).
- 테스트에서 부동소수점 수를 쉽게 비교할 수 있는 새로운 `approx()` 함수입니다. 완전한 풀 리퀘스트를 제공한 [@kalekundert](https://github.com/sponsors/kalekundert)님께 감사드립니다 ([#1441](https://github.com/pytest-dev/pytest/pull/1441)).
- 내부 `junitxml` 플러그인에 접근하여 최종 xunit 출력 파일에 전역 프로퍼티를 추가할 수 있습니다(실험적). 완전한 풀 리퀘스트를 제공한 [@tareqalayan](https://github.com/sponsors/tareqalayan)님께 감사드립니다 [#1454](https://github.com/pytest-dev/pytest/pull/1454)).
- 예외의 문자열 표현에 대해 정규 표현식을 매칭하는 새로운 `ExceptionInfo.match()` 메서드입니다 ([#372](https://github.com/pytest-dev/pytest/issues/372)). 완전한 풀 리퀘스트를 제공한 [@omarkohl](https://github.com/sponsors/omarkohl)님께 감사드립니다 ([#1502](https://github.com/pytest-dev/pytest/pull/1502)).
- `__tracebackhide__`를 이제 콜러블로도 설정할 수 있으며, 이 콜러블은 전달된 `ExceptionInfo` 객체를 바탕으로 트레이스백을 필터링할지 결정할 수 있습니다. 완전한 풀 리퀘스트를 제공한 [@The-Compiler](https://github.com/sponsors/The-Compiler)님께 감사드립니다 ([#1526](https://github.com/pytest-dev/pytest/pull/1526)).
- 플러그인이 사용자 정의 타입에 대해 알아보기 쉬운 문자열을 제공하는 데 사용할 수 있는 새로운 `pytest_make_parametrize_id(config, val)` 훅입니다. 풀 리퀘스트를 제공한 [@palaviv](https://github.com/sponsors/palaviv)님께 감사드립니다.
- `capsys`와 `capfd`에 이제 테스트 안에서 캡처를 일시적으로 비활성화하는 데 사용할 수 있는 `disabled()` 컨텍스트 관리자 메서드가 있습니다. 풀 리퀘스트를 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- 새로운 cli 플래그 `--fixtures-per-test`: 선택된 각 테스트 항목에 어떤 픽스처가 사용되는지 표시합니다. 기본적으로 픽스처의 독스트링을 보여 줍니다. `-v`와 함께 사용하면 픽스처가 정의된 위치도 표시할 수 있습니다. 풀 리퀘스트를 제공한 [@hackebrot](https://github.com/sponsors/hackebrot)님께 감사드립니다.
- 권장 엔트리 포인트로 `pytest` 명령을 도입했습니다. `py.test`도 여전히 동작하며 제거할 계획이 없다는 점에 유의하세요. 제안 [#1629](https://github.com/pytest-dev/pytest/issues/1629)를 종결합니다. 완전한 풀 리퀘스트를 제공한 [@obestwalter](https://github.com/sponsors/obestwalter)님과 [@davehunt](https://github.com/sponsors/davehunt)님께 감사드립니다 ([#1633](https://github.com/pytest-dev/pytest/pull/1633)).
- 새로운 cli 플래그:

  - `--setup-plan`: 일반적인 수집을 수행하고 잠재적인 준비 및 정리를 보고하며, 픽스처와 테스트는 실행하지 않습니다;
  - `--setup-only`: 일반적인 수집을 수행하고, 픽스처의 준비 및 정리를 실행하고 이를 보고합니다;
  - `--setup-show`: 일반적인 테스트 실행을 수행하고, 추가로 픽스처의 준비 및 정리를 표시합니다;
  - `--keep-duplicates`: py.test가 이제 명령줄에 주어진 중복 경로를 무시합니다. 같은 테스트를 명령줄에 여러 번 지정하여 여러 번 실행할 수 있던 이전 동작을 유지하려면 `--keep-duplicates` 인수를 전달하세요 ([#1609](https://github.com/pytest-dev/pytest/issues/1609));

  풀 리퀘스트를 제공한 [@d6e](https://github.com/sponsors/d6e)님, [@kvas-it](https://github.com/sponsors/kvas-it)님, [@sallner](https://github.com/sponsors/sallner)님, [@ioggstream](https://github.com/sponsors/ioggstream)님, [@omarkohl](https://github.com/sponsors/omarkohl)님께 감사드립니다.
- 새로운 CLI 플래그 `--override-ini`/`-o`: ini 파일의 값을 재정의합니다. 예: `"-o xfail_strict=True"`’. 풀 리퀘스트를 제공한 [@blueyed](https://github.com/sponsors/blueyed)님과 [@fengxx](https://github.com/sponsors/fengxx)님께 감사드립니다.
- 새로운 훅:

  - `pytest_fixture_setup(fixturedef, request)`: 픽스처 준비를 실행합니다;
  - `pytest_fixture_post_finalizer(fixturedef)`: 픽스처의 종료자 이후에 호출되며, 픽스처의 결과 캐시에 접근할 수 있습니다.

  [@d6e](https://github.com/sponsors/d6e)님, [@sallner](https://github.com/sponsors/sallner)님께 감사드립니다.
- 검사 대상이 튜플 리터럴인 assert에 대해 경고를 발생시킵니다. 튜플은 항상 참이므로 이러한 assert는 절대 실패하지 않으며 대개 실수입니다([#1562](https://github.com/pytest-dev/pytest/issues/1562) 참고). 풀 리퀘스트를 제공한 [@kvas-it](https://github.com/sponsors/kvas-it)님께 감사드립니다.
- 사용자 정의 디버거 클래스를 전달할 수 있도록 했습니다(예: `--pdbcls=IPython.core.debugger:Pdb`). 풀 리퀘스트를 제공한 [@anntzer](https://github.com/sponsors/anntzer)님께 감사드립니다.

**변경 사항**

- 플러그인이 이제 단언문 재작성의 이점을 누립니다. 풀 리퀘스트를 제공한 [@sober7](https://github.com/sponsors/sober7)님, [@nicoddemus](https://github.com/sponsors/nicoddemus)님, [@flub](https://github.com/sponsors/flub)님께 감사드립니다.
- `xpassed` 테스트의 `report.outcome`을 엄격하지 않은 모드에서는 `"passed"`로, 엄격한 모드에서는 `"failed"`로 변경했습니다. 풀 리퀘스트를 제공한 [@hackebrot](https://github.com/sponsors/hackebrot)님 ([#1795](https://github.com/pytest-dev/pytest/pull/1795))과 보고해 주신 [@gprasad84](https://github.com/sponsors/gprasad84)님 ([#1546](https://github.com/pytest-dev/pytest/issues/1546))께 감사드립니다.
- `xfail(strict=False)`(기본값)로 표시된 테스트가 이제 JUnitXML 보고서에 건너뛴 테스트 대신 통과한 테스트로 나타납니다. 풀 리퀘스트를 제공한 [@hackebrot](https://github.com/sponsors/hackebrot)님께 감사드립니다 ([#1795](https://github.com/pytest-dev/pytest/pull/1795)).
- 복사/붙여넣기를 더 쉽게 할 수 있도록 오류 보고에서 파일 위치의 경로를 강조 표시합니다. 풀 리퀘스트를 제공한 [@suzaku](https://github.com/sponsors/suzaku)님께 감사드립니다 ([#1778](https://github.com/pytest-dev/pytest/pull/1778)).
- `@pytest.fixture`로 표시된 픽스처에서 이제 `@pytest.yield_fixture` 데코레이터로 표시된 픽스처와 똑같이 `yield` 문을 사용할 수 있습니다. 이 변경으로 `@pytest.yield_fixture`는 사용 중단되며, `yield` 문을 사용하는 `@pytest.fixture`가 정리 코드를 작성하는 권장 방법이 됩니다 ([#1461](https://github.com/pytest-dev/pytest/pull/1461)). 이 문제를 알려 주신 [@csaftoiu](https://github.com/sponsors/csaftoiu)님과 풀 리퀘스트를 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- 명시적으로 전달된 parametrize id는 ascii로 이스케이프되지 않습니다 ([#1351](https://github.com/pytest-dev/pytest/issues/1351)). 풀 리퀘스트를 제공한 [@ceridwen](https://github.com/sponsors/ceridwen)님께 감사드립니다.
- 테스트 함수에 알 수 없는 픽스처가 선언되었을 때 표시되는 오류 메시지에서 이제 픽스처가 정렬됩니다. 풀 리퀘스트를 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- `pytest_terminal_summary` 훅이 이제 테스트 세션의 `exitstatus`를 인수로 받습니다. 풀 리퀘스트를 제공한 [@blueyed](https://github.com/sponsors/blueyed)님께 감사드립니다 ([#1809](https://github.com/pytest-dev/pytest/pull/1809)).
- parametrize id가 특정 테스트 id로 `None`을 받을 수 있으며, 이 경우 해당 인수에 대해 자동으로 생성된 id가 사용됩니다. 완전한 풀 리퀘스트를 제공한 [@palaviv](https://github.com/sponsors/palaviv)님께 감사드립니다 ([#1468](https://github.com/pytest-dev/pytest/pull/1468)).
- xunit 스타일의 준비/정리 메서드(`setup_method`, `setup_module` 등)의 매개변수가 이제 선택 사항이며 생략할 수 있습니다. 이 문제를 알려 주신 [@okken](https://github.com/sponsors/okken)님과 풀 리퀘스트를 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- parametrize에 중복된 id가 있을 때 자동 id 생성의 선택 방식을 개선했습니다. 완전한 풀 리퀘스트를 제공한 [@palaviv](https://github.com/sponsors/palaviv)님께 감사드립니다 ([#1474](https://github.com/pytest-dev/pytest/pull/1474)).
- 이제 pytest 경고 요약이 기본적으로 표시됩니다. 경고 요약을 명시적으로 비활성화하는 새로운 플래그 `--disable-pytest-warnings`를 추가했습니다 ([#1668](https://github.com/pytest-dev/pytest/issues/1668)).
- 수집 중 발생하는 ImportError를 더 명시적으로 만들어, 테스트 모듈/패키지의 이름을 확인하도록 사용자에게 상기시킵니다 ([#1426](https://github.com/pytest-dev/pytest/issues/1426)). 전체 PR을 제공한 [@omarkohl](https://github.com/sponsors/omarkohl)님께 감사드립니다 ([#1520](https://github.com/pytest-dev/pytest/pull/1520)).
- 기본 `--norecursedirs` 목록에 `build/`와 `dist/`를 추가했습니다. 보고해 주신 [@mikofski](https://github.com/sponsors/mikofski)님과 PR을 제공한 [@tomviner](https://github.com/sponsors/tomviner)님께 감사드립니다 ([#1544](https://github.com/pytest-dev/pytest/issues/1544)).
- 컨텍스트 관리자 형태의 `pytest.raises`가 예외가 발생하지 않았을 때 표시할 사용자 지정 `message`를 받습니다. 전체 PR을 제공한 [@palaviv](https://github.com/sponsors/palaviv)님께 감사드립니다 ([#1616](https://github.com/pytest-dev/pytest/pull/1616)).
- `conftest.py` 파일에도 이제 단언문 재작성이 적용됩니다. 이전에는 테스트 모듈에서만 사용할 수 있었습니다. PR을 제공한 [@flub](https://github.com/sponsors/flub), [@sober7](https://github.com/sponsors/sober7), [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다 ([#1619](https://github.com/pytest-dev/pytest/issues/1619)).
- doctest가 전혀 없는 텍스트 문서가 더 이상 “skipped”로 나타나지 않습니다. 보고와 함께 전체 PR을 제공한 [@graingert](https://github.com/sponsors/graingert)님께 감사드립니다 ([#1580](https://github.com/pytest-dev/pytest/pull/1580)).
- 네임스페이스 패키지 안의 모듈을 `--pyargs` 옵션과 함께 명령줄에 지정했을 때 해당 모듈을 찾을 수 있도록 보장합니다. PR을 제공한 [@taschini](https://github.com/sponsors/taschini)님께 감사드립니다 ([#1597](https://github.com/pytest-dev/pytest/pull/1597)).
- 단언문 재작성 중에 항상 전체 단언문 설명을 포함합니다. 이전 동작은 `False`가 된 하위 표현식을 중복 정보로 간주하여 숨겼습니다. 보고해 주신 [@bagerard](https://github.com/sponsors/bagerard)님께 감사드립니다 ([#1503](https://github.com/pytest-dev/pytest/issues/1503)). PR을 제공한 [@davehunt](https://github.com/sponsors/davehunt)님과 [@tomviner](https://github.com/sponsors/tomviner)님께 감사드립니다.
- `OptionGroup.addoption()`이 이제 옵션 이름이 이미 추가되었는지 확인하여 [#1618](https://github.com/pytest-dev/pytest/issues/1618)과 같은 문제를 더 쉽게 추적할 수 있습니다. 이전에는 나중에 `argparse` 라이브러리에서 예외가 발생할 뿐이었고, 옵션이 두 번 추가된 실제 이유에 대한 단서가 없었습니다.
- `yield` 기반 테스트는 사용 중단된 것으로 간주되며 pytest-4.0에서 제거될 예정입니다. PR을 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- `setup.cfg` 파일의 `[pytest]` 섹션은 다른 distutils 명령과의 충돌을 피하기 위해 이제 `[tool:pytest]`라는 이름을 사용해야 합니다([#567](https://github.com/pytest-dev/pytest/pull/567) 참조). `pytest.ini` 또는 `tox.ini` 파일의 `[pytest]` 섹션은 계속 지원되며 변경되지 않았습니다. PR을 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- `pytest_funcarg__` 접두사를 사용해 픽스처를 선언하는 방식은 사용 중단된 것으로 간주되며 pytest-4.0에서 제거될 예정입니다 ([#1684](https://github.com/pytest-dev/pytest/pull/1684)). PR을 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- `pytest.main()`에 명령줄 문자열을 전달하는 방식은 사용 중단된 것으로 간주되며 pytest-4.0에서 제거될 예정입니다. 대신 인수 리스트를 전달하는 것이 좋습니다 ([#1723](https://github.com/pytest-dev/pytest/pull/1723)).
- `getfuncargvalue`의 이름을 `getfixturevalue`로 변경했습니다. `getfuncargvalue`는 여전히 존재하지만 이제 사용 중단된 것으로 간주됩니다. PR을 제공한 [@RedBeardCode](https://github.com/sponsors/RedBeardCode)님과 [@tomviner](https://github.com/sponsors/tomviner)님께 감사드립니다 ([#1626](https://github.com/pytest-dev/pytest/pull/1626)).
- `optparse` 타입 사용 시 이제 DeprecationWarning이 발생합니다 ([#1740](https://github.com/pytest-dev/pytest/issues/1740)).
- `optparse` 하위 호환성이 float/complex 타입을 지원합니다 ([#457](https://github.com/pytest-dev/pytest/issues/457)).
- `rootdir`을 결정하는 로직을 개선하여 유효한 경로만 고려하도록 했으며, 이로써 [#1594](https://github.com/pytest-dev/pytest/issues/1594), [#1435](https://github.com/pytest-dev/pytest/issues/1435), [#1471](https://github.com/pytest-dev/pytest/issues/1471) 등 여러 문제가 수정되었습니다. 현재 동작에 맞춰 문서를 업데이트했습니다. PR을 제공한 [@blueyed](https://github.com/sponsors/blueyed), [@davehunt](https://github.com/sponsors/davehunt), [@matthiasha](https://github.com/sponsors/matthiasha)님께 감사드립니다.
- 항상 전체 단언문 설명을 포함합니다. 이전 동작은 False가 된 하위 표현식을 중복 정보로 간주하여 숨겼습니다. 보고해 주신 [@bagerard](https://github.com/sponsors/bagerard)님께 감사드립니다 ([#1503](https://github.com/pytest-dev/pytest/issues/1503)). PR을 제공한 [@davehunt](https://github.com/sponsors/davehunt)님과 [@tomviner](https://github.com/sponsors/tomviner)님께 감사드립니다.
- 매개변수화된 변수를 사용하지 않은 경우의 메시지를 개선했습니다([#1539](https://github.com/pytest-dev/pytest/issues/1539) 참조). PR을 제공한 [@tramwaj29](https://github.com/sponsors/tramwaj29)님께 감사드립니다.
- 더 일관된 스타일로 독스트링을 업데이트했습니다.
- 시작 중의 `pytest.exit(msg)`에 대해 stderr 쓰기를 추가했습니다. 이전에는 메시지가 전혀 표시되지 않았습니다. [#1210](https://github.com/pytest-dev/pytest/issues/1210)을 보고해 주신 [@BeyondEvil](https://github.com/sponsors/BeyondEvil)님께 감사드립니다. PR을 제공한 @jgsonesen님과 [@tomviner](https://github.com/sponsors/tomviner)님께 감사드립니다.
- 잘못된 테스트 선택 해제(deselection) 사유를 더 이상 표시하지 않습니다 ([#1372](https://github.com/pytest-dev/pytest/issues/1372)). PR을 제공한 [@ronnypfannschmidt](https://github.com/sponsors/ronnypfannschmidt)님께 감사드립니다.
- `--resultlog` 명령줄 옵션이 사용 중단되었습니다. 거의 사용되지 않으며 더 현대적이고 나은 대안이 있습니다([#830](https://github.com/pytest-dev/pytest/issues/830) 참조). PR을 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- 픽스처 조회 오류의 오류 메시지를 개선했습니다. 첫 줄에 ‘E’를, 나머지 줄에 ‘>’를 추가합니다. [#717](https://github.com/pytest-dev/pytest/issues/717)을 수정합니다. 보고와 PR을 제공한 [@blueyed](https://github.com/sponsors/blueyed)님, 최초 PR을 제공한 [@eolo999](https://github.com/sponsors/eolo999)님, EuroPython2016 스프린트에서 지도해 주신 [@tomviner](https://github.com/sponsors/tomviner)님께 감사드립니다.

**버그 수정**

- parametrize가 이제 중복된 테스트 id를 올바르게 처리합니다.
- `teardown_method()`에 `method` 인수가 없을 때 발생하던 내부 오류 문제를 수정했습니다 ([#1605](https://github.com/pytest-dev/pytest/issues/1605)).
- 테스트 중에 현재 작업 디렉터리(CWD)가 삭제된 경우의 예외 시각화를 수정했습니다 ([#1235](https://github.com/pytest-dev/pytest/issues/1235)). 보고해 주신 [@bukzor](https://github.com/sponsors/bukzor)님께 감사드립니다. PR은 [@marscher](https://github.com/sponsors/marscher)님이 제공했습니다.
- 괄호가 있는 논리 표현식의 테스트 출력을 개선했습니다 ([#925](https://github.com/pytest-dev/pytest/issues/925)). 보고해 주신 [@DRMacIver](https://github.com/sponsors/DRMacIver)님과 PR을 제공한 [@RedBeardCode](https://github.com/sponsors/RedBeardCode)님께 감사드립니다.
- 줄바꿈으로 끝나는 문자열에 대해 올바른 diff를 생성합니다 ([#1553](https://github.com/pytest-dev/pytest/issues/1553)). 보고해 주신 [@Vogtinator](https://github.com/sponsors/Vogtinator)님과 PR을 제공한 [@RedBeardCode](https://github.com/sponsors/RedBeardCode)님, [@tomviner](https://github.com/sponsors/tomviner)님께 감사드립니다.
- `ConftestImportFailure`가 이제 트레이스백을 표시하여 `conftest.py` 파일의 버그를 더 쉽게 식별할 수 있습니다 ([#1516](https://github.com/pytest-dev/pytest/pull/1516)). PR을 제공한 [@txomon](https://github.com/sponsors/txomon)님께 감사드립니다.
- doctest가 전혀 없는 텍스트 문서가 더 이상 “skipped”로 나타나지 않습니다. 보고와 함께 전체 PR을 제공한 [@graingert](https://github.com/sponsors/graingert)님께 감사드립니다 ([#1580](https://github.com/pytest-dev/pytest/pull/1580)).
- 사용자 지정 `__new__` 메서드가 있는 클래스의 수집을 수정했습니다. [#1579](https://github.com/pytest-dev/pytest/issues/1579)를 수정합니다. PR을 제공한 [@Stranger6667](https://github.com/sponsors/Stranger6667)님께 감사드립니다.
- metafunc.parametrize 내부의 스코프 재정의를 수정했습니다 ([#634](https://github.com/pytest-dev/pytest/issues/634)). PR을 제공한 [@Stranger6667](https://github.com/sponsors/Stranger6667)님께 감사드립니다.
- junit xml 출력의 총 테스트 집계를 수정했습니다 ([#1798](https://github.com/pytest-dev/pytest/pull/1798)). PR을 제공한 [@cboelsen](https://github.com/sponsors/cboelsen)님께 감사드립니다.
- `request.node.warn`의 줄 번호가 하나 어긋나던 오류를 수정했습니다. PR을 제공한 [@blueyed](https://github.com/sponsors/blueyed)님께 감사드립니다.

## 2.9.2 (2016-05-31)

**버그 수정**

- [#510](https://github.com/pytest-dev/pytest/issues/510) 수정: 매개변수화의 한 차원이 비어 있는 테스트를 건너뜁니다. 보고해 준 Alex Stapleton님과 PR을 제공한 [@RonnyPfannschmidt](https://github.com/sponsors/RonnyPfannschmidt)님께 감사드립니다.
- xfail이 condition 키워드 인수와 함께 동작하지 않던 문제를 수정했습니다. 이슈를 보고해 준 [@astraw38](https://github.com/sponsors/astraw38)님([#1496](https://github.com/pytest-dev/pytest/issues/1496))과 PR을 제공한 [@tomviner](https://github.com/sponsors/tomviner)님([#1524](https://github.com/pytest-dev/pytest/pull/1524))께 감사드립니다.
- `pytest.main("-c your_absolute_path")`에서 사용자 지정 설정 파일을 절대 경로로 지정할 때 발생하던 win32 경로 문제를 수정했습니다.
- 발생한 오류 클래스가 유니코드/인코딩된 바이트를 인식하지 못할 때의 최대 재귀 깊이 감지를 수정했습니다. PR을 제공한 [@prusse-martin](https://github.com/sponsors/prusse-martin)님께 감사드립니다([#1506](https://github.com/pytest-dev/pytest/pull/1506)).
- strict 모드에서 사용할 때의 `pytest.mark.skip` 마크를 수정했습니다. PR을 제공한 [@pquentin](https://github.com/sponsors/pquentin)님과 버그 수정 방법을 알려 준 [@RonnyPfannschmidt](https://github.com/sponsors/RonnyPfannschmidt)님께 감사드립니다.
- 문서를 조금씩 개선하고 수정했습니다. PR을 제공한 [@omarkohl](https://github.com/sponsors/omarkohl)님께 감사드립니다.
- `--fixtures`가 픽스처 이름마다 하나의 정의만 표시하지 않고 모든 픽스처 정의를 표시하도록 수정했습니다. PR을 제공한 [@hackebrot](https://github.com/sponsors/hackebrot)님께 감사드립니다.

## 2.9.1 (2016-03-17)

**버그 수정**

- 플러그인을 로드하지 못했을 때의 오류 메시지를 개선했습니다. PR을 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- 수정([#1178](https://github.com/pytest-dev/pytest/issues/1178)): 비 ASCII 문자가 포함된 `pytest.fail`이 pytest 내부 오류를 발생시키던 문제. PR을 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- 수정([#469](https://github.com/pytest-dev/pytest/issues/469)): 매개변수 ID에 `::`가 포함되어 있을 때 junit이 report.nodeid를 잘못 구문 분석하던 문제. PR을 제공한 [@tomviner](https://github.com/sponsors/tomviner)님께 감사드립니다([#1431](https://github.com/pytest-dev/pytest/pull/1431)).
- 수정([#578](https://github.com/pytest-dev/pytest/issues/578)): 실패 지점에 비 ASCII 줄이 포함된 SyntaxError가 py.test 내부 오류를 일으키던 문제. 보고해 준 [@asottile](https://github.com/sponsors/asottile)님과 PR을 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- 수정([#1437](https://github.com/pytest-dev/pytest/issues/1437)): 매개변수화에 바이트 문자열 정규식 패턴을 전달하면 오류를 무시하면서 utf-8로 디코딩을 시도합니다.
- 수정([#649](https://github.com/pytest-dev/pytest/issues/649)): 매개변수화된 테스트 노드를 명령줄에서 실행 대상으로 지정할 수 없던 문제.
- 수정 ([#138](https://github.com/pytest-dev/pytest/issues/138)): python 3.3+의 연쇄 예외에 대한 보고 개선

## 2.9.0 (2016-02-29)

**새 기능**

- 표시된 테스트를 무조건 건너뛰는 새로운 `pytest.mark.skip` 마크. 완전한 PR을 제공한 [@MichaelAquilina](https://github.com/sponsors/MichaelAquilina)님께 감사드립니다([#1040](https://github.com/pytest-dev/pytest/pull/1040)).
- 이제 명령줄에서 `--doctest-glob`을 여러 번 전달할 수 있습니다. PR을 제공한 [@jab](https://github.com/sponsors/jab)님과 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- 새로운 보고 옵션 `-rp`와 `-rP`는 각각 통과한 테스트의 요약과 전체 출력을 제공합니다. PR을 제공한 [@codewarrior0](https://github.com/sponsors/codewarrior0)님께 감사드립니다.
- `pytest.mark.xfail`에 이제 `XPASS` 테스트가 테스트 스위트를 실패하게 만드는 `strict` 옵션이 있습니다(기본값은 `False`). 프로젝트 단위로 이를 설정하는 데 사용할 수 있는 `xfail_strict` ini 옵션도 있습니다. 요청해 주신 [@rabbbit](https://github.com/sponsors/rabbbit)님과 PR을 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다 ([#1355](https://github.com/pytest-dev/pytest/pull/1355)).
- `Parser.addini`가 이제 `bool` 타입의 옵션을 지원합니다. PR을 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- 새로운 `ALLOW_BYTES` doctest 옵션. doctest 출력의 바이트 문자열에서 `b` 접두사를 제거합니다(`ALLOW_UNICODE`와 유사). 요청해 주신 [@jaraco](https://github.com/sponsors/jaraco)님과 PR을 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다 ([#1287](https://github.com/pytest-dev/pytest/pull/1287)).
- `KeyboardInterrupt` 발생 시 오류를 표시하려면 `--fulltrace` 옵션을 사용하라는 힌트를 제공합니다. [#1366](https://github.com/pytest-dev/pytest/issues/1366)을 수정합니다. 보고해 주신 [@hpk42](https://github.com/sponsors/hpk42)님과 PR을 제공한 [@RonnyPfannschmidt](https://github.com/sponsors/RonnyPfannschmidt)님께 감사드립니다.
- 예외의 소스 위치를 가져올 때 `IndexError` 예외를 포착합니다. 소스 줄이 의도적으로 가짜인 동적 생성 코드(픽스처와 테스트)에서 발생하던 pytest 내부 오류를 수정합니다.

**변경 사항**

- **중요**: [py.code](https://pylib.readthedocs.io/en/stable/code.html)가 `pytest` 저장소에 `pytest._code`로 병합되었습니다. 이렇게 결정한 이유는 `py.code`가 `pytest` 외부에서는 거의 쓰이지 않았고, 다른 저장소에 있다는 점 때문에 코드의 버그를 제때 수정하기 어려웠기 때문입니다. 팀은 이를 통해 해당 코드를 더 잘 리팩터링하여 분리하고 개선할 수 있기를 기대합니다. 이 변경은 사용자에게 영향을 주지 않아야 하지만, 이상한 동작을 겪을 경우에 대비해 사용자에게 알려 두는 것이 유용합니다.

  `pytest._code`의 코드는 **비공개**이며 **실험적**이므로 절대로 명시적으로 임포트해서는 안 된다는 점을 유의하십시오!

  원래의 `py.code`는 여전히 [pylib](https://pylib.readthedocs.io)에서 사용할 수 있다는 점에 유의하세요.
- `pytest_enter_pdb`가 이제 선택적으로 pytest config 객체를 받습니다. PR을 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다.
- 더 이상 쓰이지 않는 `_pytest.assertion.oldinterpret` 모듈의 제거를 포함하여 Python 2.5 이하 버전을 위한 코드와 문서를 제거했습니다. PR을 제공한 [@nicoddemus](https://github.com/sponsors/nicoddemus)님께 감사드립니다 ([#1226](https://github.com/pytest-dev/pytest/pull/1226)).
- 환경에서 `CI` 또는 `BUILD_NUMBER`가 발견되면 `-vv`를 사용하지 않더라도 이제 비교 결과가 항상 전부 표시됩니다. PR을 제공한 [@The-Compiler](https://github.com/sponsors/The-Compiler)님께 감사드립니다.
- `--lf`와 `--ff`가 이제 긴 이름을 지원합니다. 각각 `--last-failed`와 `--failed-first`입니다. PR을 제공한 [@MichaelAquilina](https://github.com/sponsors/MichaelAquilina)님께 감사드립니다.
- `pytest.raises` 실패 메시지에 예상되는 예외를 추가했습니다.
- 수집 단계에서 이제 터미널일 때만 진행 상황(“collecting X items”)을 표시합니다. 이렇게 하면 CI 통합 시스템에서 색상을 얻으려고 `--color=yes`를 사용할 때 출력이 어지러워지지 않습니다([#1397](https://github.com/pytest-dev/pytest/issues/1397)).

**버그 수정**

- `-s`와 `-c` 옵션이 이제 `xdist`에서도 동작할 것입니다. `Config.fromdictargs`는 이제 입력을 훨씬 더 충실하게 나타냅니다. 완전한 PR을 제공한 [@bukzor](https://github.com/sponsors/bukzor)님께 감사드립니다([#680](https://github.com/pytest-dev/pytest/issues/680)).
- 수정([#1290](https://github.com/pytest-dev/pytest/issues/1290)): 단언문 재작성에서 Python 3.5의 `@` 연산자를 지원합니다. 테스트 케이스와 함께 보고해 준 [@Shinkenjoe](https://github.com/sponsors/Shinkenjoe)님과 PR을 제공한 [@tomviner](https://github.com/sponsors/tomviner)님께 감사드립니다.
- utf-8 설명 메시지의 서식 지정을 수정했습니다([#1379](https://github.com/pytest-dev/pytest/issues/1379)). PR을 제공한 [@biern](https://github.com/sponsors/biern)님께 감사드립니다.
- 사용 가능한 모든 옵션(auto/long/short/line/native/no)을 설명하도록 [트레이스백 스타일 문서](how-to/output.md#how-to-modifying-python-tb-printing)를 수정했습니다. v2.6부터 `auto`가 기본값입니다. PR을 제공한 [@hackebrot](https://github.com/sponsors/hackebrot)님께 감사드립니다.
- 수정([#1422](https://github.com/pytest-dev/pytest/issues/1422)): junit record_xml_property가 같은 이름의 레코드를 여러 개 허용하지 않던 문제.

## 2.8.7 (2016-01-24)

- #1338 수정: monkeypatch에 예측 가능한 객체 해석을 사용합니다.

## 2.8.6 (2016-01-21)

- #1259 수정: junitxml에서 중복된 nodeid를 허용합니다. 이는 pytest-pep8 + pytest-flakes와 같은 플러그인 조합을 실패하게 하던 회귀였습니다.
- 표준 I/O 캡처를 활성화한 상태로 `--pdb`를 사용할 때 pyreadline에서 발생하는 예외에 대한 우회 방법. PR을 제공한 Erik M. Bray님께 감사드립니다.
- #900 수정: `monkeypatch` 호출의 대상이 `ImportError`를 발생시키는 경우의 오류 메시지를 개선했습니다.
- #1292 수정: monkeypatch 호출(setattr, setenv 등)이 이제 O(1)입니다. 보고해 준 David R. MacIver님과 PR을 제공한 Bruno Oliveira님께 감사드립니다.
- #1223 수정: `--pdb`를 사용할 때 캡처된 stdout과 stderr가 버려지지 않고 이제 pdb에 진입하기 전에 올바르게 표시됩니다. PR을 제공한 Cal Leeming님께 감사드립니다.
- #1305 수정: `pytest_terminal_summary` 중에 발생한 pytest 경고가 이제 올바르게 표시됩니다. 보고해 준 Ionel Maries Cristian님과 PR을 제공한 Bruno Oliveira님께 감사드립니다.
- #628 수정: doctest에 유니코드가 포함되어 있을 때 발생하던 내부 UnicodeDecodeError를 수정했습니다. 보고해 준 Jason R. Coombs님과 PR을 제공한 Bruno Oliveira님께 감사드립니다.
- #1334 수정: setup 오류 시 캡처된 stdout을 jUnit XML 보고서에 추가합니다. PR을 제공한 Georgy Dyuldin님께 감사드립니다.

## 2.8.5 (2015-12-11)

- #1243 수정: 수집 중에 주입된 클래스 어트리뷰트가 pytest를 망가뜨릴 수 있던 문제를 수정했습니다. Alexei Kozlenok님이 PR을 제공했으며, 리뷰와 도움을 준 Ronny Pfannschmidt님과 Bruno Oliveira님께 감사드립니다.
- #1074 수정: 전체 트리를 객체에 저장하는 대신 junitxml 청크를 미리 계산합니다. 보고해 준 Bruno Oliveira님과 PR을 제공한 Ronny Pfannschmidt님께 감사드립니다.
- #1238 수정: 여러 인수를 받는 `pytest.deprecated_call()`을 수정했습니다(2.8.4에서 생긴 회귀). 보고해 준 Alex Gaynor님과 PR을 제공한 Bruno Oliveira님께 감사드립니다.

## 2.8.4 (2015-12-06)

- #1190 수정: 사용 중단된 함수가 같은 모듈의 다른 테스트에서 이미 호출된 경우에도 이제 `deprecated_call()`이 동작합니다. 보고해 준 Mikhail Chernykh님과 PR을 제공한 Bruno Oliveira님께 감사드립니다.
- #1198 수정: `--pastebin` 옵션이 이제 Python 3에서 동작합니다. PR을 제공한 Mehdy Khoshnoody님께 감사드립니다.
- #1219 수정: 캡처된 출력에 비 ASCII 문자가 포함되어 있을 때도 이제 `--pastebin`이 올바르게 동작합니다. PR을 제공한 Bruno Oliveira님께 감사드립니다.
- #1204 수정: 고약한 __getattr__()이 있는 상태에서 수집할 때 발생하던 또 다른 오류. PR을 제공한 Freya Bruhin님께 감사드립니다.
- 실행된 테스트가 없을 때 출력되는 요약을 수정했습니다. PR을 제공한 Freya Bruhin님께 감사드립니다.
- #1185 수정 - MANIFEST.in이 sdist에 들어가야 할 내용과 정확히 일치하도록 보장
- 모범 사례에 맞춰 문서를 여러 군데 현대화했습니다. PR을 제공한 Bruno Oliveira님께 감사드립니다.

## 2.8.3 (2015-11-18)

- #1169 수정: 함수와 메서드에 사용하는 @unittest.skip 데코레이터를 지원하기 위해 TestCaseFunction의 테스트 케이스에 __name__ 어트리뷰트를 추가했습니다. PR을 제공한 Lee Kamentsky님께 감사드립니다.
- #1035 수정: 테스트 모듈 수준 객체에 __getattr__()이 있는 경우의 테스트 수집. 보고해 준 Suor님과 PR을 제공한 Bruno Oliveira / Tom Viner님께 감사드립니다.
- #331 수정: 클래스의 콜러블 인스턴스인 경우처럼 실패를 올바르게 보고할 수 없는 테스트는 수집하지 않습니다.
- #1133 수정: 항목 하나가 더 이상 존재하지 않는 파일에 속하는 트레이스백을 필터링할 때 발생하던 내부 오류를 수정했습니다. PR을 제공한 Bruno Oliveira님께 감사드립니다.
- 실패한 테스트의 이름이 출력에서 눈에 띄도록 빨간색으로 강조하는 개선을 했습니다. PR을 제공한 Gabriel Reis님께 감사드립니다.
- 문서에 더 많은 발표 자료 추가
- –ignore cli 옵션에 대한 문서 확장
- setuptools 통합에 pytest-runner 사용
- OS X El Capitan 시스템 무결성 보호와의 상호작용에 대한 사소한 수정(Florian님께 감사드립니다)

## 2.8.2 (2015-10-07)

- #1085 수정: Python 2에서 인코딩된 바이트 문자열을 pytest.parametrize에 전달할 때의 인코딩 오류를 올바르게 처리합니다. 보고해 준 Themanwithoutaplan님과 PR을 제공한 Bruno Oliveira님께 감사드립니다.
- #1087 수정: Python 3에서 빈 바이트 문자열을 pytest.parametrize에 전달할 때의 SystemError를 처리합니다. 보고해 준 Paul Kehrer님과 PR을 제공한 Bruno Oliveira님께 감사드립니다.
- #995 수정: 항목 하나가 exec() 문으로 생성된 트레이스백을 필터링할 때 발생하던 내부 오류를 수정했습니다. 기여해 준 Daniel Hahler, Ashley C Straw, Philippe Gauthier, Pavel Savchenko님과 PR을 제공한 Bruno Oliveira님께 감사드립니다.
- #1100 및 #1057 수정: autouse 픽스처와 doctest 모듈을 사용할 때 발생하는 오류. 기여해 주신 Sergey B Kirpichev님과 Vital Kudzelka님, PR을 제공한 Bruno Oliveira님께 감사드립니다.

## 2.8.1 (2015-09-29)

- #1034 수정: addhook의 pytest_logwarning 호출에 누락된 nodeid 추가. PR을 제공한 Simon Gomizelj님께 감사드립니다.
- ‘deprecated_call’은 이제 DeprecationWarning 또는 PendingDeprecationWarning으로만 충족됩니다. 2.8.0 이전에는 모든 경고를 허용했고, 2.8.0에서는 DeprecationWarning만 허용하게 되었습니다(PendingDeprecationWarning은 제외). 이슈를 제기한 Alex Gaynor님과 PR을 제공한 Eric Hunsberger님께 감사드립니다.
- 이슈 #1073 수정: 플러그인일 가능성이 있는 객체에 대해 __getattr__를 호출하지 않습니다. 이로써 pytest-django와의 비호환성이 수정됩니다. 기여해 주신 Andreas Pelme, Bruno Oliveira, Ronny Pfannschmidt님과 수정을 제공한 Holger Krekel님께 감사드립니다.
- 이슈 #704 수정: 플러그인 로딩 중의 versionconflict를 더 매끄럽게 처리합니다. PR을 제공한 Bruno Oliveira님께 감사드립니다.
- 이슈 #1064 수정: “pytest-xdist” 플러그인과 함께 사용할 때 테스트 보고서가 잘못된 테스트에 할당되던 “”–junitxml” 회귀. 보고해 주신 Daniel Grunwald님과 PR을 제공한 Bruno Oliveira님께 감사드립니다.
- (실험적) SEMVER 스타일의 버전 관리를 더 많이 채택하고 git 저장소에서 master 브랜치의 의미를 변경합니다. “master” 브랜치는 이제 버그 수정, 즉 마이크로 릴리스를 대상으로 하는 변경을 유지합니다. “features” 브랜치는 pytest의 마이너 또는 메이저 릴리스에서만 릴리스됩니다.
- distutils에 대한 문서 참조를 제거하여 이슈 #766을 수정했습니다. Russel Winder님께 감사드립니다.
- 이슈 #1030 수정: 이제 항목 노드 id를 생성할 때 바이트 문자열을 이스케이프하여 항상 직렬화할 수 있게 합니다. 보고해 주신 Andy Freeland님과 PR을 제공한 Bruno Oliveira님께 감사드립니다.
- Python 2: 매개변수화된 유니코드 값을 ascii로 변환할 수 있으면 노드 id에 해당 ascii 표현을 사용합니다.
- 이슈 #411 수정: 단언문 비교 예제에 __eq__ 메서드를 추가합니다. Ben Webb님께 감사드립니다.
- 이슈 #653 수정: deprecated_call을 컨텍스트 관리자로 사용할 수 있습니다.
- 이슈 877 수정: ascii가 아닌 repr이 있는 단언문 설명을 올바르게 처리합니다. 보고해 주신 Mathieu Agopian님과 PR을 제공한 Ronny Pfannschmidt님께 감사드립니다.
- 이슈 1029 수정: 캐시 값을 쓸 때 발생하는 오류를 pytest-warnings로 변환

## 2.8.0 (2015-09-18)

- 마지막 실행에서 실패한 테스트만 실행하거나 “실패한 테스트를 먼저” 실행하는 새로운 `--lf` 및 `-ff` 옵션. 이 기능은 이전에 외부 플러그인이던 pytest-cache를 pytest 코어로 이식하여 제공됩니다. 하위 호환성 없음: 테스트 실행 간에 데이터를 유지하는 pytest-cache의 기능을 사용했다면 더 이상 집합(set)을 직렬화하지 않는다는 점에 유의하세요. 대부분의 병합 작업을 해 주신 Ronny Pfannschmidt님께 감사드립니다.
- “-r” 옵션이 이제 가능한 모든 보고를 포함하는 “a”를 받습니다. “fEsxXw”를 명시적으로 전달하는 것과 비슷합니다 (issue960). PR을 제공한 Abhijeet Kasurde님께 감사드립니다.
- 버전별 inspection 헬퍼를 도입하여 python3.5 사용 중단 경고를 방지합니다. Michael Droettboom님께 감사드립니다.
- issue562 수정: @nose.tools.istest가 이제 완전히 반영됩니다.
- issue934 수정: 문자열 비교가 실패하고 diff가 너무 커서 -vv를 전달하지 않으면 표시할 수 없을 때에도 diff의 몇 줄은 표시합니다. 보고해 주신 Freya Bruhin님과 PR을 제공한 Bruno Oliveira님께 감사드립니다.
- issue736 수정: 매개변수화 마커와 결합했을 때 픽스처 매개변수가 버려지던 버그를 수정했습니다. PR을 제공한 Markus Unterwaditzer님께 감사드립니다.
- issue710 수정: ALLOW_UNICODE doctest 옵션 도입. 활성화하면 예상 doctest 출력의 유니코드 문자열에서 `u` 접두사가 제거됩니다. 이를 통해 유니코드를 사용하는 doctest를 Python 2와 3에서 변경 없이 실행할 수 있습니다. 보고해 주신 Jason R. Coombs님과 PR을 제공한 Bruno Oliveira님께 감사드립니다.
- parametrize가 이제 enum, 정규식, 클래스 객체(클래스 인스턴스가 아님)에 대해서도 의미 있는 테스트 ID를 생성합니다. PR을 제공한 Freya Bruhin님께 감사드립니다.
- 경고가 발생하는지 단언하는 ‘warns’를 추가했습니다(‘raises’와 유사). PR을 제공한 Eric Hunsberger님께 감사드립니다.
- issue683 수정: 이미 적용된 마크를 다시 적용하지 않습니다. PR을 제공한 ojake님께 감사드립니다.
- 캡처 실패를 더 잘 처리하여 /dev/null로 유실되는 예외를 줄였습니다. PR을 제공한 David Szotten님께 감사드립니다.
- issue730 수정: –genscript 옵션을 사용 중단하고 이에 대해 경고합니다. 보고해 주신 Ronny Pfannschmidt님과 PR을 제공한 Christian Pommranz님께 감사드립니다.
- issue751 수정: ids가 있는 다중 parametrize가 테스트 메서드가 두 개 이상인 클래스를 매개변수화할 때 발생하는 버그. 보고해 주신 Sergey Chipiga님과 PR을 제공한 Jan Bednarik님께 감사드립니다.
- issue82 수정: 기본적으로 setup.cfg/pytest.ini/tox.ini 파일의 위치와 그 상위에서 conftest 파일을 로드하지 않습니다(이를 재정의하기 위해 –confcutdir을 여전히 설정할 수 있습니다). PR을 제공한 Bruno Oliveira님께 감사드립니다.
- issue768 수정: python 모듈에서 발견된 독스트링이 세션 픽스처를 설정하지 않던 문제. 보고해 주신 Jason R. Coombs님과 PR을 제공한 Bruno Oliveira님께 감사드립니다.
- 기본 임시 디렉터리 아래에 디렉터리를 만드는 데 사용할 수 있는 세션 스코프 픽스처 `tmpdir_factory`를 추가했습니다. 이전에 이 객체는 `config` 객체의 `_tmpdirhandler` 어트리뷰트로 설치되었지만, 이제 공식 API의 일부이며 `config._tmpdirhandler` 사용은 사용 중단되었습니다. PR을 제공한 Bruno Oliveira님께 감사드립니다.
- issue808 수정: pytest의 내부 단언문 재작성 훅이 이제 선택적인 [**PEP 302**](https://peps.python.org/pep-0302/) get_data API를 구현하므로 테스트가 옆에 있는 데이터 파일에 접근할 수 있습니다. 요청과 예제를 제공한 xmo-odoo님과 PR을 제공한 Bruno Oliveira님께 감사드립니다.
- 이제 사용법 오류 시 rootdir과 inifile이 표시됩니다. 알 수 없는 옵션을 추가하는 예기치 않은 ini 파일을 pytest가 읽어 들이는 것과 같은 문제를 사용자가 진단하는 데 도움이 됩니다. #821에서 문제를 알려 주신 Pavel Savchenko님과 PR을 제공한 Bruno Oliveira님께 감사드립니다.
- 모든 테스트가 건너뛰어졌거나 xpass/xfail된 경우, 또는 테스트가 전혀 실행되지 않은 경우와 같은 경고 상황에서 요약 막대가 이제 노란색으로 표시됩니다(issue500에 대한 부분적인 수정입니다).
- issue812 수정: 명령줄에 지정한 디렉터리에 테스트가 없거나 명령줄 옵션 필터(예: -k)로 모든 테스트가 걸러진 경우처럼 테스트가 전혀 실행되지 않은 상황에서 pytest가 이제 상태 코드 5로 종료합니다. Eric Siegerman님(issue812)과 PR을 제공한 Bruno Oliveira님께 감사드립니다.
- 모든 테스트가 건너뛰어졌거나 xpass/xfail된 경우, 또는 테스트가 전혀 실행되지 않은 경우와 같은 경고 상황에서 요약 막대가 이제 노란색으로 표시됩니다(issue500 관련). Eric Siegerman님께 감사드립니다.
- 새로운 `testpaths` ini 옵션: 루트 디렉터리에서 pytest를 실행할 때 테스트를 검색할 디렉터리 목록입니다. 프로젝트에 테스트용 디렉터리가 명확히 지정되어 있을 때 테스트 수집 속도를 높이는 데 사용할 수 있으며, 테스트가 없는 모든 디렉터리에 대해 norecursedirs를 설정하는 것보다 대개 더 실용적입니다. 아이디어를 주신 Adrian님(#694)과 PR을 제공한 Bruno Oliveira님께 감사드립니다.
- issue713 수정: doctest 실패에 대한 JUnit XML 보고서. Punyashloka Biswal님께 감사드립니다.
- issue970 수정: pytest 내부 경고가 이제 터미널에 “warnings” 대신 “pytest-warnings”로 표시되므로, 해당 경고가 내장 “warnings” 모듈이 아니라 pytest에서 나온 것임을 사용자가 명확히 알 수 있습니다. Bruno Oliveira님께 감사드립니다.
- junitxml 테스트 소요 시간에 setup과 teardown을 포함합니다. Janne Vanhala님께 감사드립니다.
- issue735 수정: Python 3.4+ 디버그 버전에서의 단언문 실패
- 테스트 모듈 임포트 동작을 sys.path의 앞에 추가하는 대신 뒤에 추가하도록 변경할 수 있는 새로운 옵션 `--import-mode`. 테스트 대상 패키지의 임포트 루트가 동일하더라도 설치된 버전의 패키지를 대상으로 테스트 모듈을 더 잘 실행할 수 있습니다. 다음 예에서:

  ```python
  testing/__init__.py
  testing/test_pkg_under_test.py
  pkg_under_test/
  ```

  `--import-mode=append`를 사용하면 테스트가 설치된 버전의 pkg_under_test를 대상으로 실행되지만, 기본적으로는 항상 로컬 버전을 사용합니다. Holger Krekel님께 감사드립니다.
- pytester: `TmpTestdir.delete_loaded_modules()` 메서드를 추가하고 `inline_run()`에서 이를 호출하여 임시 모듈을 다시 로드할 수 있게 했습니다. Eduardo Schettino님께 감사드립니다.
- pluginmanager API와 코드를 내부적으로 리팩터링하여, pytest와 무관하고 비교적 단순한 pluginmanager와 로컬 conftest 파일 처리를 비롯한 많은 동작을 추가하는 PytestPluginManager를 명확히 구분했습니다. 문서화된 메서드 측면에서는 하위 호환되는 변경이지만, 특히 pluginmanager.add_shutdown() API와 같은 세부 사항에 의존하던 서드파티 플러그인은 여전히 깨질 수 있습니다. Holger Krekel님께 감사드립니다.
- pluginmanagement: impl/spec 전용 매개변수를 설정하기 위한 `pytest.hookimpl` 및 `pytest.hookspec` 데코레이터를 도입했습니다. 이는 본래 테스트 함수용 마커만 담기 위한 `pytest.mark`를 사용하던 이전 방식을 대체하며, 이전 방식은 이제 사용 중단되었습니다.
- “플러그인 작성” 문서를 작성하고 다듬었습니다. 이제 별도의 페이지가 있으며 “플러그인 사용/설치`` 페이지와 분리되어 있습니다.
- issue732 수정: 모든 훅 호출 지점에서 플러그인을 올바르게 등록 해제하여 테스트 실행 중에 임시 플러그인을 사용할 수 있게 했습니다.
- 훅 구현의 `__multicall__` 인수를 사용 중단하고 이에 대해 경고합니다. 대신 pytest-2.7에서 이미 도입된 `hookwrapper` 메커니즘을 사용하세요.
- 기본적으로 프로세스 내(inprocess) 테스트를 사용하여 pytest 자체 테스트 스위트의 속도를 크게 높였습니다(–runpytest=subprocess로 테스트 실행을 수정하여 여러 곳에서 대신 서브프로세스를 생성할 수 있습니다). 테스트에서 pytest를 실행하는 주요 API는 “runpytest()”이며, 특정 방식으로 테스트를 실행해야 하면 “runpytest_subprocess”와 “runpytest_inprocess”를 사용합니다. 모든 경우에 RunResult를 반환받지만, 프로세스 내 실행의 결과에는 기록된 이벤트/보고서가 담긴 “reprec” 어트리뷰트도 있습니다.
- monkeypatch.setattr(“x.y”, raising=False)가 “y”가 기존에 없는 어트리뷰트일 때 실제로 예외를 발생시키지 않도록 수정했습니다. Freya Bruhin님께 감사드립니다.
- issue741 수정: testdir.run의 실행 출력을 복사/붙여넣기할 수 있게 했습니다. Bruno Oliveira님께 감사드립니다.
- 모든 `conftest.py` 파일을 무시하는 새로운 `--noconftest` 인수를 추가했습니다.
- JUnit-XML 출력에 `file` 및 `line` 어트리뷰트를 추가했습니다.
- issue890 수정: 모든 문서 파일의 확장자를 `txt`에서 `rst`로 변경했습니다. PR을 제공한 Abhijeet님께 감사드립니다.
- issue714 수정: 특정 argname에 indirect=True 매개변수를 적용하는 기능을 추가했습니다. Elizaveta239님께 감사드립니다.
- issue890 수정: 모든 문서 파일의 확장자를 `txt`에서 `rst`로 변경했습니다. PR을 제공한 Abhijeet님께 감사드립니다.
- issue957 수정: “# doctest: SKIP” 옵션이 이제 doctest를 PASSED가 아니라 SKIPPED로 등록합니다. 보고해 주신 Thomas Grainger님과 PR을 제공한 Bruno Oliveira님께 감사드립니다.
- issue951: xml 출력에 추가 정보를 기록할 수 있는 새로운 record_xml_property 픽스처를 추가했습니다. PR을 제공한 David Diaz님께 감사드립니다.
- issue949: 일반 옵션(예: `-s`, `-v` 등) 뒤의 경로가 이제 `rootdir`과 `ini` 파일을 찾는 데 올바르게 사용됩니다. 보고해 주신 Peter Lauri님과 PR을 제공한 Bruno Oliveira님께 감사드립니다.

## 2.7.3 (2015-09-15)

- `importorskip`에서 ‘dev’, ‘rc’ 또는 그 밖의 정수가 아닌 버전 문자열을 허용합니다. PR을 제공한 Eric Hunsberger님께 감사드립니다.
- issue856 수정: 모든 출력(예: –fixtures)에서 –color 매개변수를 고려합니다. 보고해 주신 Barney Gale님과 PR을 제공한 Bruno Oliveira님께 감사드립니다.
- issue855 수정: pytest.main의 `plugins` 인수로 str 객체를 전달하면 아무 효과 없이 조용히 무시되는 대신, 이제 임포트하여 플러그인으로 등록할 모듈 이름으로 해석됩니다. 보고해 주신 xmo-odoo님과 PR을 제공한 Bruno Oliveira님께 감사드립니다.
- issue744 수정: Python 3.5+의 ast.Call 변경에 대한 수정. Guido van Rossum, Matthias Bussonnier, Stefan Zimmermann, Thomas Kluyver님께 감사드립니다.
- issue842 수정: 클래스에 마커를 적용해도 역시 마커가 있는 슈퍼클래스로 더 이상 해당 마커가 전파되지 않습니다. 보고해 주신 xmo-odoo님과 PR을 제공한 Bruno Oliveira님께 감사드립니다.
- pytest.deprecated_call 호출 후에도 경고 함수를 보존합니다. PR을 제공한 Pieter Mulder님께 감사드립니다.
- issue854 수정: unittest.TestCase 서브클래스의 클래스 멤버로 정의된 autouse yield_fixture가 이제 예상대로 작동합니다. 보고해 주신 xmo-odoo님과 PR을 제공한 Bruno Oliveira님께 감사드립니다.
- issue833 수정: –fixtures가 이제 첫 번째 테스트 파일에 선언된 픽스처만이 아니라 수집된 테스트 파일의 모든 픽스처를 표시합니다. 보고해 주신 Freya Bruhin님과 PR을 제공한 Bruno Oliveira님께 감사드립니다.
- issue863 수정: 여러 마커를 사용할 때 skip/xfail 조건이 충족되면 건너뛴 테스트가 이제 올바른 사유를 보고합니다. 보고해 주신 Raphael Pierzina님과 PR을 제공한 Bruno Oliveira님께 감사드립니다.
- tmpdir 픽스처 초기화를 최적화하여 테스트 세션이 더 빨라집니다(특히 pytest-xdist를 사용할 때). 눈에 보이는 유일한 효과는 이제 pytest가 이 픽스처로 생성한 모든 디렉터리에 $TEMP 디렉터리의 하위 디렉터리를 사용한다는 점입니다(기본값은 $TEMP/pytest-$USER). PR을 제공한 Bruno Oliveira님께 감사드립니다.

## 2.7.2 (2015-06-23)

- issue767 수정: Python 2.6에서 pytest.raises의 value 어트리뷰트에 예외 인스턴스가 들어 있지 않던 문제. 테스트 케이스를 제공한 Eric Siegerman님과 PR을 제공한 Bruno Oliveira님께 감사드립니다.
- junitxml과 결과 로그를 위한 디렉터리를 자동으로 생성합니다. Aron Curzon님께 감사드립니다.
- issue713 수정: doctest 실패에 대한 JUnit XML 보고서. Punyashloka Biswal님께 감사드립니다.
- issue735 수정: Python 3.4+ 디버그 버전에서의 단언문 실패. Benjamin Peterson님께 감사드립니다.
- issue114 수정: skipif 마커가 내부 skipping 플러그인으로 보고됩니다. 보고해 준 Floris Bruynooghe님과 PR을 제공한 Bruno Oliveira님께 감사드립니다.
- issue748 수정: unittest.SkipTest가 pytest 내부 unittest 플러그인으로 보고됩니다. 보고해 준 Thomas De Schampheleire님과 PR을 제공한 Bruno Oliveira님께 감사드립니다.
- issue718 수정: python 2에서 정렬할 수 없는 요소가 포함된 집합의 표현을 생성하지 못하던 문제. Edison Gustavo Muenz님께 감사드립니다.
- issue756 수정, issue752(및 유사한 이슈) 수정: 트레이스백 생성 알고리즘이 개선된 py-1.4.29에 의존합니다.

## 2.7.1 (2015-05-19)

- issue731 수정: False 설명을 축약할 때 객체의 repr에 짝이 맞지 않는 중괄호가 있을 수 있는데, 이로 인해 혼란을 일으키지 않습니다. 보고와 테스트 케이스를 제공한 Carl Meyer님께 감사드립니다.
- issue553 수정: FixtureLookupError에서 inspect.getsourcelines 실패를 올바르게 처리합니다. 이 실패는 내부 오류로 이어져 원래 문제를 알아보기 어렵게 했습니다. 초기 진단과 패치를 제공한 talljosh님과 최종 패치를 제공한 Bruno Oliveira님께 감사드립니다.
- issue660 수정: 픽스처 인수의 순서와 관계없이 스코프 불일치 접근 오류를 올바르게 보고합니다. 또한 사용자에게 정보를 제공하지 않는 pytest 내부 트레이스백을 피합니다. Holger Krekel님께 감사드립니다.
- 릴리스 절차를 간소화하고 문서화했습니다. 또한 모든 버전(setup.py와 문서 생성에서 쓰이는 버전)을 이제 _pytest/__init__.py에서 읽습니다. Holger Krekel님께 감사드립니다.
- yield 픽스처가 실험적이라는 표현을 제거하도록 문서를 수정했습니다. yield 픽스처는 앞으로도 계속 유지됩니다 :) Bruno Oliveira님께 감사드립니다.
- 요구 사항에 환경 마커를 사용하여 휠(wheel) 빌드를 지원합니다. Ionel Maries Cristian님께 감사드립니다.
- 테스트가 SystemExit를 발생시켰을 때 stdout 캡처 출력이 사라지는 등의 형태로 드러난, 2.6.4 대비 회귀를 수정했습니다. Holger Krekel님께 감사드립니다.
- 적어도 pytest-xdist에서 사용하는 pytester 플러그인의 _pytest 픽스처를 다시 도입했습니다.

## 2.7.0 (2015-03-26)

- issue435 수정: 단언문 재작성이 활성화되어 있을 때 reload()가 동작하도록 합니다. Daniel Hahler님께 감사드립니다.
- issue616 수정: conftest.py 파일과 그 안에 포함된 픽스처의 가시성이 이제 정확한 현재 작업 디렉터리나 사용된 테스트 인수와 관계없이 올바르게 고려됩니다. conftest 가시성에 대한 체계적인 테스트를 담고 있으며 이제 통과하는 PR235를 제공한 Eric Siegerman님께 깊이 감사드립니다. 이 변경은 `rootdir` 개념도 도입하는데, 이는 새로운 pytest 헤더로 출력되며 pytest 사용자 지정 웹 페이지에 문서화되어 있습니다.
- “diverted” 테스트, 즉 한 파일에서 수집되었지만 실제로는 다른 파일에서 온 테스트(예: 테스트 클래스의 테스트가 다른 파일의 기본 클래스에서 온 경우)의 보고 방식을 변경했습니다. 이제 nodeid를 표시하고 접미사로 다른 파일을 나타냅니다.
- 환경 변수 PYTEST_ADDOPTS로 명령줄 옵션을 설정하는 기능을 추가했습니다.
- bitbucket과 github의 새로운 pytest-dev 팀에 대한 문서를 추가했습니다. <https://pytest.org/en/stable/contributing.html> 을 참조하십시오. 이를 추진하고 초기 작업을 해 준 Anatoly님께 감사드립니다.
- issue650 수정: doctest의 임포트 오류를 건너뛰기로 바꾸는 새로운 옵션 `--doctest-ignore-import-errors`. 완전한 PR을 제공한 Charles Cloud님께 감사드립니다.
- issue655 수정: python2/3이 sys.exc_info를 픽스처/테스트로 누출하여 서드파티 코드에서 실패를 일으키는 여러 경우를 우회합니다.
- issue615 수정: 단언문 재작성이 불리언 연산의 서식을 지정할 때 % 기호를 올바르게 이스케이프하지 않아, 불리언과 나머지 연산자를 섞어 쓰면 오류가 발생했습니다. 보고, 분류, 수정을 해 준 Tom Viner님께 감사드립니다.
- issue351 구현: parametrize의 ids를 콜러블로 지정하여 사용자 지정 테스트 ID를 생성하는 기능을 추가했습니다. 아이디어와 구현을 제공한 Brianna Laugher님께 감사드립니다.
- 특정 훅의 실행을 자신의 목적에 맞게 감싸려는 플러그인에 유용한 새로운 hookwrapper 메커니즘을 도입하고 문서화했습니다. 이는 pytest 자체와 일부 외부 플러그인이 사용하는, 문서화되지 않은 `__multicall__` 프로토콜을 대체합니다. pytest-2.8에서는 기존 `__multicall__` 지원을 중단하고 hookwrapper 프로토콜만 지원할 예정입니다.
- 플러그인 훅 호출 속도를 대폭 향상
- 내장 pytest 플러그인에서 hookwrapper 메커니즘을 사용합니다.
- doctest 플래그를 위한 doctest ini 옵션을 추가했습니다. Holger Peters님께 감사드립니다.
- 매개변수에 마크를 지정하려는데 그 매개변수가 콜러블인 경우, “데코레이터”로 쓰는 경우와 구분하기 위해 reason도 전달해야 한다는 설명을 문서에 추가했습니다. Tom Viner님께 감사드립니다.
- issue600에서 논의한 대로 “python_classes”와 “python_functions” 옵션이 이제 테스트 탐색에 glob 패턴을 지원합니다. Ldiary Translations님께 감사드립니다.
- 매개변수화된 픽스처를 매개변수화되지 않은 픽스처로 재정의할 수 있고 그 반대도 가능합니다(bubenkoff).
- issue463 수정: ‘parameterize’라는 잘못된 철자에 대해 구체적인 오류를 발생시킵니다(pfctdayelise).
- 실패 시 `sys.last_value`, `sys.last_type`, `sys.last_traceback`이 설정되므로 사용자가 사후 디버깅으로 오류를 살펴볼 수 있습니다(almarklein).

## 2.6.4 (2014-10-24)

- ndiff와 pprint를 사용하여 이터러블에 대한 단언문 실패 보고를 개선했습니다.
- 소스 트리에서 오래된 일본어 문서를 제거했습니다.
- “pytest_addhooks” 훅 문서. Bruno Oliveira님께 감사드립니다.
- 플러그인 색인 문서를 업데이트했습니다. Bruno Oliveira님께 감사드립니다.
- issue557 수정: “-k”에서는 문자열 시작 부분에 부정을 나타내는 기존 스타일의 “-“만 허용하며, 그마저도 사용 중단되었습니다. 대신 “not”을 사용하세요. 이를 통해 매개변수에 “-“가 나타난 매개변수화된 테스트를 선택할 수 있습니다.
- issue604 수정: 단언문 메시지의 % 문자를 이스케이프합니다.
- issue620 수정: 바이너리 blob의 의미에 대한 설명을 –genscript 대상에 추가했습니다. Dinu Gherman님께 감사드립니다.
- issue614 수정: pastebin 지원을 수정했습니다.
- issue620 수정: 바이너리 blob의 의미에 대한 설명을 –genscript 대상에 추가했습니다. Dinu Gherman님께 감사드립니다.
- issue614 수정: pastebin 지원을 수정했습니다.

## 2.6.3 (2014-09-24)

- issue575 수정: xunit-xml이 수집 오류를 오류가 아닌 실패로 보고하던 문제. Oleg Sinyavskiy님께 감사드립니다.
- issue582 수정: setuptools 예제를 수정했습니다. Laszlo Papp님과 Ronny Pfannschmidt님께 감사드립니다.
- capture.EncodedFile을 피클링할 때 발생하던 무한 재귀 버그를 수정했습니다. Uwe Schmitt님께 감사드립니다.
- issue589 수정: 예외를 표시할 때 numpy 등과 잘못 상호작용하던 문제를 수정했습니다. 모든 RuntimeError를 해당 예외로 간주하는 대신 정확히 “maximum recursion depth exceed” 예외인지 확인합니다(py 의존성에 구현됨). 이 이슈를 분석해 준 Charles Cloud님께 감사드립니다.
- conftest 관련 픽스처 가시성 문제를 수정했습니다. 테스트 패키지 밖의 CWD에서 실행하면 pytest가 픽스처 탐색을 잘못 수행했습니다. 재현 가능한 예제를 찾아낸 Wolfgang Schnerring님께 감사드립니다.
- pytest_enter_pdb 훅을 도입했습니다(예를 들어 pytest_timeout이 대화형으로 pdb에 진입할 때 타임아웃을 취소하는 데 필요합니다). Wolfgang Schnerring님께 감사드립니다.
- Python 함수가 아닌 테스트 항목에서도 xfail/skip을 확인합니다. Floris Bruynooghe님께 감사드립니다.

## 2.6.2 (2014-09-05)

- cx_freeze 같은 도구를 사용하여 pytest를 실행 파일에 쉽게 내장할 수 있게 해 주는 pytest.freeze_includes() 함수를 추가했습니다. 예제와 근거는 문서를 참조하십시오. Bruno Oliveira님께 감사드립니다.
- 단언문 재작성 캐시 무효화의 정밀도를 개선했습니다.
- issue561 수정: autouse 픽스처 예제를 python3에 맞게 조정했습니다.
- issue453 수정: “n{”, “n}”, “n~”를 포함하는 __repr__에서 발생하던 단언문 재작성 문제.
- issue560 수정: “else:”나 “finally:” 뒤의 같은 줄에 문이 이어지는 경우 코드를 올바르게 표시합니다.
- monkeypatch 문서의 예제를 수정했습니다. t-8ch님께 감사드립니다.
- issue572 수정: tmpdir 문서 예제를 python3에 맞게 바로잡았습니다.
- Python 2.6은 추가적인 argparse 의존성 때문에 다른 빌드와 다르므로 universal 휠로 표시하지 않습니다. issue566을 수정합니다. sontek님께 감사드립니다.
- issue549 구현: 사용자가 제공한 단언문 메시지가 이제 py.test 인트로스펙션 메시지를 대체하지 않고 그에 더해 표시됩니다.

## 2.6.1 (2014-08-07)

- –verbose 출력에 더 이상 줄 번호를 표시하지 않으며, 이제 출력은 순수하게 nodeid입니다. 줄 번호는 실패 보고서에 계속 표시됩니다. Floris Bruynooghe님께 감사드립니다.
- 단언문 재작성으로 인해 pytest-xdist 워커 노드가 서로 다른 테스트를 수집할 수 있던 issue437을 수정했습니다. Bruno Oliveira님께 감사드립니다.
- issue555 수정: sys.stdout.errors에 접근하는 일부 distutils 및 그 밖의 코드를 만족시키기 위해 캡처 스트림에 “errors” 어트리뷰트를 추가했습니다.
- issue547 수정: 출력 캡처가 비활성화(“-s”)되어 있을 때도 capsys/capfd가 동작합니다.
- issue170 처리: pytest.mark.xfail(…)에서 선택적 “raises=EXC” 인수로 예상되는 예외를 지정할 수 있습니다. 여기서 EXC는 단일 예외이거나 예외 클래스의 튜플일 수 있습니다. 완전한 PR을 제공한 David Mohr님께 감사드립니다.
- unittest.mock.patch 데코레이터가 “new” 인수를 사용할 때 pytest와의 통합을 수정했습니다. 테스트와 PR을 제공한 Nicolas Delaby님께 감사드립니다.
- 인수에 “::” 노드 ID 지정(“-v” 출력에서 복사하여 붙여 넣은 것)이 포함된 경우 conftest 파일을 감지하지 못하던 문제 수정
- “::”로 구분된 부분의 끝에 있고 그 부분에 “.py” 확장자가 있는 경우에만 “@NUM”을 제거하도록 하여 issue544 수정
- py.std 임포트 헬퍼를 사용하지 않고 직접 임포트합니다. Bruno Oliveira님께 감사드립니다.

## 2.6

- 픽스처의 예외를 해당 스코프에 따라 캐시합니다 (issue 467).
- issue537 수정: 기본적으로 이전의 단언문 재해석 코드를 임포트하지 않습니다.
- issue364 수정: 기본 트레이스백 표현을 줄이고 개선했습니다. 새로운 “–tb=auto” 옵션(기본값)은 첫 번째와 마지막 항목에 대해서만 긴 트레이스백을 표시합니다. 모든 항목을 긴 형식으로 출력하는 이전 동작은 “–tb=long”으로 얻을 수 있습니다. 또한 짧은 항목은 이제 기본적으로 “–tb=native”의 항목과 매우 비슷하게 출력됩니다.
- issue514 수정: 단언문 재해석이 비공개 클래스 어트리뷰트를 인식하도록 함
- -v 출력에 테스트의 전체 노드 ID가 포함되도록 변경했습니다. 사용자는 테스트 실행 결과에서 줄 번호를 포함한 노드 ID를 복사하여 위치 인수로 사용함으로써 단일 테스트만 실행할 수 있습니다.
- issue 475 수정: 잘못된 예외 타입으로 pytest.raises를 호출하면 일찍, 이해하기 쉽게 실패합니다.
- issue516 수정: getting-started에서 현재 의존성을 안내합니다.
- setup.py를 조금 정리하고 지원 버전을 명시했습니다. PR을 제공한 Jurko Gospodnetic님께 감사드립니다.
- -v로 테스트를 실행할 때 XPASS 색상을 빨간색 대신 노란색으로 변경했습니다.
- issue473 수정: 이중으로 패치할 때 mock이 바인딩되지 않은 메서드를 클래스 딕셔너리에 넣는 문제를 우회합니다.
- issue498 수정: 픽스처 종료자가 실패하더라도 해당 픽스처가 반드시 무효화되도록 합니다.
- issue453 수정: format_exception이 망가지지 않도록 pytest_assertrepr_compare 훅 결과의 줄바꿈을 이제 이스케이프합니다.
- 새로운 내부 경고 시스템: pytest는 이제 테스트 수집이나 실행에서 이상한 점을 감지하면 경고를 생성합니다. 경고는 최종적으로 새로운 pytest_logwarning 훅으로 전달되며, 이 훅은 현재 터미널 플러그인에만 구현되어 있습니다. 터미널 플러그인은 요약 줄에 경고를 표시하고 -rw(경고 보고)가 지정되면 더 자세한 내용을 보여 줍니다.
- __init__이 있는 테스트 클래스와, 테스트 모듈에서 테스트처럼 보이지만 함수가 아닌 콜러블에 대해 건너뛰기를 경고로 변경합니다.
- issue436 수정: 이전의 불안정한 휴리스틱 대신 parse_known_args의 결과를 사용하여 명령줄 인수에서 초기 conftest 파일을 찾는 방식을 개선했습니다. 이 영역의 테스트와 초기 수정 방안을 제공한 Marc Abramowitz님께 감사드립니다.
- issue #479 수정: 테스트 모듈을 수집/로드하는 동안 발생하는 nose/unittest(2) SkipTest 예외를 올바르게 처리합니다. 완전한 PR을 제공한 Marc Schlaich님께 감사드립니다.
- issue490 수정: 문서에 pytest_load_initial_conftests를 포함하고 독스트링을 개선했습니다.
- issue472 수정: 명령줄 구문 분석보다 먼저 호출되면 `pytest.config.getvalue()`가 동작할 수 없음을 명확히 했습니다.
- PR123 병합: 테스트에서 mock.patch 데코레이터와의 통합을 개선했습니다.
- issue412 수정: stdout/stderr의 FD 수준 스트림을 조작해도 이제 비정상 종료 없이 캡처됩니다.
- issue483 수정: trial/py33이 이제 올바르게 동작합니다. PR을 제공한 Daniel Grana님께 감사드립니다.
- “python setup.py test”와의 pytest 통합 예제를 개선했습니다. 이제 추가 옵션을 따옴표로 묶은 문자열로 전달할 수 있는 범용 “-a” 또는 “–pytest-args” 옵션이 있습니다. Trevor Bekolay님께 감사드립니다.
- 내부 캡처 메커니즘을 단순화하고 FD1/FD2를 변경하는 테스트나 setup에 대해 더 견고하게 만들었습니다. 또한 이제 단일 테스트에서 pytest.pdb()와 더 잘 통합됩니다.
- pytest 자체 테스트 스위트의 누수 감지 개선, Marc Abramowitz님의 PR 제공
- issue492 수정: test_writeorg의 누수를 방지합니다. Marc Abramowitz님께 감사드립니다.
- issue493 수정: `python setup.py test`로 doc 디렉터리의 테스트를 실행하지 않습니다(이를 위해서는 tox -e doctesting을 사용하십시오).
- issue486 수정: 초기 conftest 로드 실패의 보고와 처리 개선
- 내부 conftest 처리를 일부 정리하고 단순화했습니다.
- 예외를 잡을 때 참조 순환을 끊기 위해 조금 더 노력합니다. Jurko Gospodnetic님께 감사드립니다.
- issue443 수정: skip 예제가 올바른 비교를 사용하도록 수정했습니다. Alex Groenholm님께 감사드립니다.
- 모듈, 클래스, 함수(unittest 스타일 클래스 포함)에서 nose 스타일의 `__test__` 어트리뷰트를 지원합니다. False로 설정하면 해당 테스트는 수집되지 않습니다.
- issue512 수정: monkeypatch 플러그인에서 설정되지 않았을 수 있는 인수에 대해 “<notset>”을 표시합니다. 문서의 출력을 개선합니다.

## 2.5.2 (2014-01-29)

- issue409 수정: py27/cx_freeze에서 문제를 일으키는 collections.abc 임포트를 시도하지 않음으로써 cx_freeze와 더 잘 상호 운용됩니다. 보고하고 원인을 추적해 준 Wolfgang L.님께 감사드립니다.
- 거의 모든 곳에서 “py.test” 대신 “pytest”를 사용하도록 문서와 코드를 수정했습니다. 완전한 PR을 제공한 Jurko Gospodnetic님께 감사드립니다.
- issue425 수정: “py.test -h”의 끝에 –markers와 –fixtures가 지정된 테스트 경로(또는 현재 디렉터리)에 따라 동작한다는 점을 언급합니다.
- issue413 수정: 유니코드 어트리뷰트가 있는 예외가 이제 python2와 pytest-xdist 실행에서도 올바르게 출력됩니다. (이 수정에는 py-1.4.20이 필요합니다)
- pylib 1.4.20.dev2(rev 13d9af95547e)의 py.io 캡처를 복사, 정리, 통합
- issue416 처리: conftest.py 로드 의미 체계에 관한 문서를 명확히 했습니다.
- issue429 수정: assert 표현식에서 비 ASCII 문자가 포함된 바이트 문자열의 비교가 이제 더 잘 동작합니다. Floris Bruynooghe님께 감사드립니다.
- capfd/capsys.capture를 비공개로 변경합니다. 사용되지 않으며 노출되어서는 안 됩니다.

## 2.5.1 (2013-12-17)

- Tobias Bieniek님의 새로운 문서 스타일 PR을 병합했습니다.
- issue403 수정: 수집 노드 안에서 이름이 같은 여러 함수의 매개변수화를 허용합니다. 보고와 분석을 해 준 Andreas Kloeckner님과 Alex Gaynor님께 감사드립니다.
- pytest.fixture()와 pytest.yield_fixture()에 ids 인수를 추가하여 매개변수화된 픽스처가 매개변수의 ID를 지정할 수 있도록 합니다. Floris Bruynooghe님께 감사드립니다.
- junitxml 플러그인에서 항상 바이너리 xml 이스케이프를 사용하여 issue404를 수정했습니다. Ronny Pfannschmidt님께 감사드립니다.
- issue407 수정: addoption 독스트링이 optparse 대신 argparse를 가리키도록 수정했습니다. Daniel D. Wright님께 감사드립니다.

## 2.5.0 (2013-12-12)

- pytest 자체의 자동화된 릴리스 테스트에서 python2.5를 제외했습니다. 이는 아마도 곧 동작하지 않게 될 것이라는 뜻입니다(하지만 이번 릴리스에서는 여전히 동작한다고 생각합니다).
- 매개변수화된 픽스처나 함수 인수가 관련된 경우 종료자를 호출하는 구현을 단순화하고 수정했습니다. 종료 처리는 이제 “teardown 단계”가 아니라 setup 시점에 지연 수행됩니다. 처음에는 이상하게 들릴 수 있지만, 이는 복잡한 코드에서도 setup/teardown을 올바르게 처리하도록 보장하는 데 도움이 됩니다. 사용자 수준 코드는 pytest_runtest_teardown 훅을 구현하면서 특정 픽스처 인스턴스가 그 안에서 정리되기를 기대하지 않는 한 영향을 받지 않아야 합니다(그럴 가능성은 매우 낮으며, 어차피 신뢰할 수 없었을 것입니다).
- PR90: 터미널 색상 모드를 강제하는 –color=yes[|no|](#id1150)auto 옵션을 추가했습니다(“auto”가 기본값). Marc Abramowitz님께 감사드립니다.
- issue319 수정: 단언문 오류에서 유니코드를 올바르게 표시합니다. 완전한 PR을 제공한 Floris Bruynooghe님께 깊이 감사드립니다. 또한 이제 py>=1.4.19에 의존하게 됩니다.
- issue396 수정: 클래스의 메서드 수와 관계없이 클래스 스코프의 매개변수화된 테스트를 올바르게 정렬하고 종료 처리합니다.
- issue323을 더 나은 방식으로 다시 수정했습니다. 스코프별/픽스처별로 테스트를 재정렬하는 내부 알고리즘이 더 이상 재귀적이지 않으므로, 이제 매개변수화가 런타임 재귀 오류를 일으키는 일은 없어야 합니다(이전에는 꼬리 호출 재귀였기 때문에 함수 스코프가 아닌 매개변수가 966개를 초과하면 문제가 생길 수 있었습니다).
- issue290 수정: 이제 같은 값을 반복하는 매개변수화를 예비적으로 지원합니다(두 번째 호출이 첫 번째 호출처럼 동작하는지 테스트할 때 유용한 경우가 있습니다).
- issue240 종료 - pytest 모듈 임포트의 작동 방식을 정확히 문서화하고, 두 가지 일반적인 테스트 디렉터리 레이아웃과 이것이 [**PEP 420**](https://peps.python.org/pep-0420/)-네임스페이스 패키지와 상호 작용하는 방식을 다룹니다.
- issue246 수정: 함수보다 높은 스코프의 매개변수화된 픽스처에 의존하는 독립적인 픽스처에서 종료자 순서가 LIFO가 되도록 수정했습니다. (상당한 노력이 들었으니 이 문장의 복잡함을 양해해 주십시오 :) 정확한 실패 예제를 제공한 Ralph Schmitt님께 감사드립니다.
- 매개변수화된 테스트 ID에만 인덱스를 사용하도록 매개변수용 특수 인덱스를 구현하여 issue244 수정
- 모든 종료자를 실행하되 처음 실패한 종료자의 예외를 저장했다가 다시 발생시켜 teardown이 여전히 실패한 것이 되도록 함으로써 issue287을 수정했습니다. 처음 실패한 예외가 다른 종료자가 실패한 원인일 수 있으므로 그 예외를 다시 발생시킵니다.
- mock.patch나 그 밖의 표준 데코레이터 래핑을 테스트 메서드와 함께 사용할 때의 순서를 수정했습니다. 이는 issue346을 수정하며 무작위로 발생하는 “xdist” 수집 실패에도 도움이 될 것입니다. 원인을 분리하는 데 도움을 준 Ronny Pfannschmidt님과 Donald Stufft님께 감사드립니다.
- issue357 수정: 유효한 python 표현식이 아닌 단순 문자열로도 필터링할 수 있도록 “-k” 표현식을 특수 처리합니다. 예: “-k 1.3”은 1.3으로 매개변수화된 모든 테스트와 일치합니다. “-k None”은 이름에 “None”이 있는 모든 테스트를 필터링하며, 반대로 “-k ‘not None‘“도 가능합니다. 이전에는 이러한 예가 구문 오류를 발생시켰습니다.
- unittest 호환성 개선으로 trial이 자체적으로 처리할 수 있게 되었으므로 trial 지원 코드를 제거하여 issue384 수정
- 플러그인을 임포트할 때 ImportError가 발생하면 이를 숨기지 않습니다. issue375를 수정합니다.
- issue275 수정: doctest 텍스트 파일을 실행할 때 usefixtures와 autouse 픽스처를 허용합니다.
- –resultlog가 때때로만 존재하는 “reprcrash” 어트리뷰트 대신 longrepr에만 의존하도록 하여 issue380을 수정했습니다.
- issue122 처리: 일찍 리스트로 풀어냄으로써 @pytest.fixture(params=iterator)를 허용합니다.
- pytest 자체 테스트의 pexpect-3.0 호환성을 수정했습니다. (issue386을 수정합니다)
- 중첩된 parametrize 값 마커를 허용합니다. PR을 제공한 James Lan님께 감사드립니다.
- 새로운 monkeypatch.setattr(import_path, value) API의 유니코드 처리를 수정했습니다. Rob Dennis님께 감사드립니다. issue371을 수정합니다.
- junitxml의 유니코드 처리를 수정했으며, issue368을 수정합니다.
- Python 2의 단언문 재작성 모드에서 코딩 쿠키 감지를 수정했습니다. 이슈 #330을 참조하십시오.
- “–runxfail”이 명령형 pytest.xfail 호출을 아무 동작도 하지 않게 만들도록 합니다(pytest.mark.xfail 마커는 이미 무력화하고 있었습니다).
- pytest / pkg_resources 상호 작용 개선: [**PEP 302**](https://peps.python.org/pep-0302/)를 준수하는 AssertionRewritingHook 로더가 이제 setuptools/pkg_resources에 올바르게 등록되어 pkg_resources.resource_stream 메서드가 제대로 작동합니다. issue366을 수정합니다. 조사와 전체 PR을 제공한 Jason R. Coombs님께 감사드립니다.
- pytestconfig 픽스처는 전체 테스트 실행 동안 같은 객체이므로 이제 세션 스코프입니다. issue370을 수정합니다.
- 마커가 의외로 오동작하거나 혼동을 일으키는 다음 경우를 방지합니다:

  ```python
  @pytest.mark.some(lambda arg: ...)
  def test_function():
  ```

  이 예제는 pytest가 @pytest.mark.some이 이미 데코레이트할 함수를 받는다고 가정하기 때문에 올바르게 동작하지 않았습니다. 이제 적어도 이 인수가 람다인지 감지하므로 예제가 동작합니다. 이 문제를 제기해 준 Alex Gaynor님께 감사드립니다.
- 잘못된 인코딩/ascii를 확인하는 테스트를 pypy에서 xfail로 처리합니다(pypy는 오류를 내지 않습니다). issue385를 수정합니다.
- 현재 pytest 자체에는 필요하지 않지만, varnames()가 내부적으로 클래스의 __init__을 처리하도록 합니다. 캐싱도 수정했습니다. issue376을 수정합니다.
- issue221 수정: __init__.py가 없는 네임스페이스 패키지의 임포트를 올바르게 처리합니다.
- 몽키패칭을 피하도록 내부 FixtureRequest 처리를 리팩터링했습니다. 사용자에게 드러나는 긍정적인 효과 중 하나는 이제 “request” 객체를 클로저에서 사용할 수 있다는 것입니다.
- pytest.importskip(modname, minverstring)의 버전 비교 수정
- pytest가 unittest-API를 “plain” 네임스페이스에 복제하지 않는다는 점을 nose 호환성 문서에서 명확히 하여 issue377을 수정했습니다.
- @mock이 적용된 테스트 함수의 상세 보고 수정

## 2.4.2 (2013-10-04)

- Windows에서는 colorama와 더 새로운 py lib을 요구하여, py.io.TerminalWriter()가 이제 자체 ctypes 편법 대신 colorama를 사용합니다. (issue365를 수정합니다) 이 문제를 제기해 준 Paul Moore님께 감사드립니다.
- 내부 구현상의 기이한 점(묻지 마십시오) 때문에 “repr”과 “attr” 및 다른 이름이 잘못된 일치를 일으키던 “-k” 테스트 매칭을 수정했으며, 이제 올바르게 구현되었습니다. issue345를 수정합니다.
- 특히 매개변수화를 사용할 때 tmpdir 픽스처가 너무 긴 파일 이름을 만들지 않도록 합니다(issue354).
- pytest-pep8 및 pytest-flakes와 pytest 간의 상호 작용 수정(mark 플러그인의 수집 이름 처리에서 항목에 항상 함수가 있다고 가정했으나, 이러한 플러그인 등에서는 그렇지 않음). Andi Zeidler님께 감사드립니다.
- pytest-pep8 및 pytest-flakes 같은 플러그인이 node.keywords 의사 딕셔너리의 번거로운 세부 사항을 피할 수 있도록 node.get_marker/node.add_marker API 도입. 문서도 이에 맞게 조정했습니다.
- 시작 시 stdout을 “dup”하려던 시도는 지저분하므로 제거. 테스트가 표준 FD를 엉망으로 만드는 경우는 일반 캡처로 충분히 잡아낼 수 있습니다.
- 플러그인 호환성을 위해 config.do_configure()로 연결되는 pluginmanager.do_configure(config) 추가

## 2.4.1 (2013-10-02)

- parser.addoption()을 사용할 때 “type” 키워드에 전달된 유니코드 인수도 해당 타입으로 변환되어야 합니다. Floris Bruynooghe님과 @dnozay님께 감사드립니다. (issue360과 issue362 수정)
- argcomplete 사용 시 점이 포함된 파일 이름의 자동 완성 수정. Anthon van der Neuth님께 감사드립니다. (issue361 수정)
- 매개변수화를 지정할 때 1-튜플 (“arg”,)을 사용하는 경우의 회귀 수정(매개변수화의 값이 튜플 안에 중첩되어 전달되었음). Donald Stufft님께 감사드립니다.
- 문서 오타 수정 병합, Andy Dirnberger님께 감사드립니다

## 2.4

알려진 비호환성:

- python2.7 이상에서 –genscript를 호출하면 python2.7 이상에서 동작하는 독립 실행형 스크립트만 얻게 됩니다. python2.5와도 호환되는 버전을 얻으려면 Python2.6을 사용하십시오.
- 해당하는 setup 메서드가 실패하면 모든 xunit 스타일 teardown 메서드(nose 스타일, pytest 스타일, unittest 스타일)가 호출되지 않습니다. 아래의 issue322를 참고하십시오.
- pytest_plugin_unregister 훅은 제대로 호출된 적이 없고 이 훅의 알려진 구현도 없으므로 제거되었습니다.
- pytest.fixture로 데코레이트된 함수는 더 이상 제너레이터일 수 없습니다(즉, yield를 사용할 수 없습니다). 이 변경으로 예상치 못한 실제 문제가 발생하면 2.4.1에서 되돌릴 수도 있습니다. 하지만 언제든지 내부 함수/제너레이터를 작성해 반환하고, 반환된 제너레이터를 순회하도록 픽스처 소비자를 변경할 수 있습니다. 이 변경은 새로운 `pytest.yield_fixture` 데코레이터를 대신 제공하면서 이루어졌습니다. 아래를 참고하십시오.

새 기능:

- 새로운 `pytest.yield_fixture` 데코레이터를 실험적으로 도입. pytest.fixture와 정확히 같은 매개변수를 받지만 픽스처 함수에서 `return statement` 대신 `yield` 문을 요구합니다. 이를 통해 픽스처 함수에서 “with 스타일” 컨텍스트 관리자를 직접 통합할 수 있으며, 일반적으로 종료 처리 콜백을 등록하는 대신 “yield 이후” 부분을 teardown 코드로 취급하게 됩니다. 논의에 참여해 주신 Andreas Pelme, Vladimir Keleshev, Floris Bruynooghe, Ronny Pfannschmidt님과 그 밖의 많은 분께 감사드립니다.
- “reason”도 함께 지정된 경우 skipif/xfail에 불리언 표현식을 직접 사용할 수 있도록 허용. 모듈 간에 마커를 임포트할 때 예상치 못한 일을 막아 주므로 “불리언 조건”을 권장하도록 건너뛰기 문서를 다시 작성했습니다. 조건을 문자열로 지정하는 방식도 계속 완전히 지원됩니다.
- 보고: 실패/오류가 발생했는지 또는 모두 통과했는지에 따라 마지막 줄을 빨간색 또는 초록색으로 표시. Christian Theunert님께 감사드립니다.
- “import pdb ; pdb.set_trace()”가 캡처와 관련하여 기본적으로 동작하도록 하여(더 이상 “-s”가 필요 없음) `pytest.set_trace()`는 단순한 단축 표현이 됨.
- issue181 수정: –pdb가 이제 수집 오류(및 내부 오류)에서도 동작합니다. 이는 약간의 내부 리팩터링과 새로운 훅 `pytest_exception_interact`의 도입으로 구현되었습니다(다음 항목 참고).
- issue341 수정: IDE/터미널이 디버깅을 가로챌 수 있는 새로운 실험적 훅 도입: `pytest_exception_interact(node, call, report)`.
- 모듈의 클래스/함수를 패치하는 더 짧은 호출 방법을 제공하는 새로운 monkeypatch.setattr() 변형:

  > monkeypatch.setattr(“requests.get”, myfunc)

  위 호출은 “requests” 모듈의 “get” 함수를 `myfunc`로 교체합니다.
- issue322 수정: setUpClass가 실패하면 tearDownClass를 실행하지 않습니다. 최초 수정을 제공해 주신 Mathieu Agopian님께 감사드립니다. 또한 모든 pytest/nose 종료 처리 함수가 동일한 일반 동작을 따르도록 했습니다. 즉, setupX가 존재하고 실패하면 teardownX를 실행하지 않습니다. 이를 위해 노드의 setup 단계에서만 호출할 수 있는 새로운 헬퍼 메서드 “node.addfinalizer()”를 내부적으로 도입했습니다.
- pytest.mark.parametrize() 시그니처 단순화: argnames를 지정할 때 CSV로 구분된 문자열을 전달할 수 있도록 허용. 예를 들어 `pytest.mark.parametrize("input,expected", [(1,2), (2,3)])`도 이전의 `pytest.mark.parametrize(("input", "expected"), ...)`와 마찬가지로 동작합니다.
- setUpModule/tearDownModule 감지 지원 추가. Brian Okken님께 감사드립니다.
- “argcomplete”를 사용하여 옵션의 탭 자동 완성 통합. PR을 제공해 주신 Anthon van der Neut님께 감사드립니다.
- 옵션 이름을 하이픈으로 구분된 긴 옵션으로 변경하되 기존 철자도 하위 호환되도록 유지. py.test -h는 하이픈이 들어간 버전만 표시합니다. 예를 들어 “–collect-only”가 표시되지만 “–collectonly”도 (하위 호환성을 위해) 계속 유효합니다. 구현해 주신 Anthon van der Neut님과 저희를 독려해 주신 Hynek Schlawack님께 깊이 감사드립니다.
- issue 308 수정 - 매개변수화할 때 개별 매개변수 집합에 mark/xfail/skip을 적용할 수 있도록 허용. Brianna Laugher님께 감사드립니다.
- 서드파티 플러그인이 conftest가 로드되기 전에 작업을 수행할 수 있도록 새로운 실험적 pytest_load_initial_conftests 훅 호출.

버그 수정:

- issue358 수정 - 새로운 parser.parse_known_args 메서드를 사용하여 이제 캡처 옵션을 더 올바르게 파싱합니다.
- pytest는 이제 optparse 대신 argparse를 사용합니다(Anthon님께 감사드립니다). 따라서 python2.6 이하 환경에 설치하는 경우 “argparse”가 의존성으로 추가됩니다.
- issue333 수정: 잘못된 unittest/pytest 훅 상호 작용 사례 수정.
- PR27: 수집 중 nose.SkipTest를 올바르게 처리. Antonio Cuni, Ronny Pfannschmidt님께 감사드립니다.
- issue355 수정: junitxml이 testsuite 태그에 name=”pytest” 어트리뷰트를 넣습니다.
- issue336 수정: 플러그인의 autouse 픽스처가 다시 동작합니다.
- issue279 수정: 표준 데이터 타입에 대한 단언문 실패 시 객체 비교를 개선하고 collections.abc를 인식합니다. Brianna Laugher님과 Mathieu Agopian님께 감사드립니다.
- issue317 수정: 단언문 재작성기가 is_package 메서드 지원
- issue335 수정: pytest.raises()가 반환하는 py.code.ExceptionInfo() 객체 문서화. Mathieu Agopian님께 감사드립니다.
- setup.py에서 암시적 distribute_setup 지원 제거.
- issue305 수정: pyc 파일을 쓸 때 발생하는 모든 문제 무시.
- SO-17664702: 픽스처 함수가 부분적으로 실패하더라도 픽스처 종료 처리 함수 호출(이전에는 종료 처리 함수가 항상 호출되지는 않았음)
- issue320 수정 - 모듈 수준 함수와 함께 사용할 때 픽스처의 클래스 범위 수정. Anatoly Bubenkoff님께 감사드립니다.
- “-q” 또는 “-qq”를 지정하여 서로 다른 수준의 “더 조용한” 보고를 얻을 수 있습니다(Katarzyna Jachim님께 감사드립니다)
- issue300 수정 - 하위 디렉터리에서 py.test를 시작할 때의 conftest 로드 순서 수정.
- issue323 수정 - 많은 모듈 범위 인수 매개변수화의 정렬
- sessionfinish 훅이 세션 시작 시와 동일한 cwd 컨텍스트로 실행되도록 함(pytest-cov처럼 상대 경로로 출력 파일을 쓰는 플러그인의 동작을 바로잡는 데 도움이 됨)
- issue316 수정 - 문서에서 수집 훅을 올바르게 참조
- issue 306 수정 - -k/-m 옵션을 정리하여 각각 마커/테스트 이름/키워드에만 일치하도록 함. Wouter van Ackooy님께 감사드립니다.
- python 모듈에 있는 doctest의 doctest 집계 개선 – doctest 항목이 없는 파일은 더 이상 표시되지 않으며 doctest 예제는 별도의 테스트 항목으로 집계됩니다. Danilo Bellini님께 감사드립니다.
- 릴리스된 py-1.4.14에 의존하여 issue245 수정. 이 버전에서는 py.io.dupfile이 모드가 없는 파일에서도 동작하도록 수정되었습니다. Jason R. Coombs님께 감사드립니다.
- 테스트 출력에 제어 문자가 포함된 경우의 junitxml 생성 수정. issue267을 해결합니다. Jaap Broekhuizen님께 감사드립니다
- issue338 수정: setup/teardown 오류에도 –tb 스타일 적용. Maho님께 감사드립니다.
- issue307 수정 - 예제에서 yaml.safe_load 사용. Mark Eichin님께 감사드립니다.
- parametrize 오류 메시지 개선. Brianna Laugher님께 감사드립니다
- pytest_terminal_summary(terminalreporter) 훅에서 이제 “.section(title)” 및 “.line(msg)” 메서드를 사용하여 테스트 실행이 끝날 때 추가 정보를 출력할 수 있습니다.

## 2.3.5 (2013-04-30)

- issue169 수정: setup/teardown 오류에서도 –tb=style을 반영합니다.
- 테스트 함수 수집 시 픽스처 함수를 절대 고려하지 않음
- 테스트 항목의 재실행 허용 / pytest-reruntests 플러그인을 수정하는 데 도움이 되고 유지되는 픽스처/리소스 참조를 줄이는 데도 도움이 됨
- 통과한 테스트에 대해서도 캡처된 stdout/stderr를 junitxml 출력에 포함(Adam Goucher님께 감사드립니다)
- Issue 265 - setup을 하지 않았다면 teardown을 시도하지 않도록 nose setup/teardown을 setupstate와 통합
- issue 271 - 워커 노드에서 junitxml을 쓰지 않음
- Issue 274 - doctest가 예제 위치를 알지 못할 때 전체 doctest 예제를 표시하려고 하지 않음
- issue 280 - 버그가 있는 CPython 2.6.0에서 단언문 재작성 비활성화
- doctest에서 픽스처를 가져올 수 있도록 “getfixture()” 헬퍼 주입. Andreas Zeidler님께 감사드립니다
- issue 259 - 단언문 재작성 시 Python 2의 기본 소스 인코딩인 ASCII와 일관되도록 함
- issue 251 - init이 있는 클래스를 무시하는 대신 건너뜀으로 보고
- issue250 매개변수화 이름과 값에 unicode/str을 섞어 사용해도 이제 동작함
- issue257, 단언문에 의해 촉발된, 주석 줄로 끝나는 소스의 컴파일이 python2.5에서 더 이상 실패하지 않음(py>=1.4.13.dev6을 통해 수정)
- python3.3에서도 동작하는 독립 실행형 스크립트를 생성하도록 –genscript 옵션 수정(임포터 순서)
- issue171 - 단언문 재작성에서 일부 전역 변수의 repr 표시
- “-k”의 옵션 도움말 수정
- 배포판의 긴 설명을 README.rst로 이동
- metafunc.parametrize()의 독스트링 개선
- 테스트 함수에서 capsys를 pytest.set_trace()와 함께 사용하면 capsys.readouterr()를 확인할 때 문제가 발생하던 버그 수정
- python_functions 테스트 탐색을 사용자 지정할 때 “_”로 시작하는 접두사 지정 허용. (Graham Horler님께 감사드립니다)
- 추가 데이터를 새 줄에 더 들여써서 표시하도록 PYTEST_DEBUG 추적 출력 개선
- skip/fail 같은 OutcomeException의 예외 어트리뷰트가 초기화되도록 보장
- issue 260 - 일반 unittest 케이스에 nose의 특수 setup을 사용하지 않음
- issue134 수정 - 지정된 테스트 항목의 실행을 막는 수집 오류 출력
- issue266 수정 - MarkEvaluator 표현식에서 유니코드 허용

## 2.3.4 (2012-11-20)

- yield로 생성된 테스트 함수에서 이제 autouse 픽스처가 활성화되지만 픽스처를 funcarg로 받을 수는 없습니다. 어차피 yield 대신 2.0 이후의 parametrize 기능을 사용하는 것이 권장됩니다. 참고: <http://pytest.org/en/stable/example/how-to/parametrize.html>
- a/conftest.py 파일에 autouse 픽스처를 정의하고 a/tests/test_some.py에 테스트가 있으면 해당 픽스처가 발견되지 않던 autouse 문제 수정
- issue226 수정 - 픽스처 teardown의 LIFO 순서
- issue224 수정 - 256자를 초과하는 인수를 사용한 호출이 이제 동작함
- issue91 수정 - 예제에 패키지/디렉터리 수준 setup 추가 및 논의
- item.keywords[…]=assignment를 통해 마커를 동적으로 정의할 수 있도록 허용하고 “-m” 옵션과 통합
- “-k”가 “-m”과 동일하게 표현식을 받도록 하여 -k “name1 or name2” 등으로 작성할 수 있습니다. “TestClass.test_method”와 같은 특수 구문을 사용했다면 약간의 비호환성이 있습니다. 이제 특정 테스트 클래스의 특정 메서드와 일치시키려면 -k “TestClass and test_method”로 작성해야 합니다.

## 2.3.3 (2012-11-06)

- issue214 수정 - 활성 요청이 없으면 getattr 접근 시 예외가 발생하는 flask의 request 객체와 같은 특수 객체가 포함된 모듈을 파싱. Thomas Waldmann님께 감사드립니다.
- issue213 수정 - __eq__ 연산자를 지원하지 않는 numpy 배열 같은 값으로 매개변수화 허용
- issue215 수정 - test_python.org를 여러 파일로 분할
- issue148 수정 - 클래스에 적용된 @unittest.skip을 이제 인식하여 setUpClass/tearDownClass를 호출하지 않음. Pavel Repin님께 감사드립니다
- issue209 수정 - AST 이전 인터프리터를 위한 문 찾기 기능을 다시 도입한 최신 pylib에 의존하여 python2.4 지원을 다시 도입
- nose 지원: setup이 콜러블인 경우에만 호출. Andrew Taumoefolau님께 감사드립니다
- issue219 수정 - TROVE 목록에 py2.4-3.3 분류자 추가
- 트레이스백에서 *,** 인수 값이 이제 일반 인수 옆에 표시됨(Manuel Jacob님께 감사드립니다)
- issue217 수정 - pytest의 픽스처와 함께 mock.patch 지원 - mock-1.0.1 또는 python3.3에 내장된 unittest.mock이 필요합니다.
- issue127 수정 - pytest_addoption() 문서를 개선하고 일관성을 위해 `config.getoption(name)` 헬퍼 함수 추가.

## 2.3.2 (2012-10-25)

- issue208 및 issue29 수정 - 긴 모듈의 트레이스백을 출력할 때 오래 멈추는 현상을 피하기 위해 새 py 버전 사용
- issue205 수정 - 하위 디렉터리에서 pytest_pycollect_makemodule 및 pytest_pycollect_makeitem을 사용자 지정하는 conftest가 이제 올바르게 동작함
- 매개변수화된 setup의 teardown 순서 수정
- issue127 수정 - pytest_addoption 및 관련 객체에 대한 문서 개선.
- unittest 동작 수정: 정의된 테스트 메서드가 있는 경우에만 TestCase.runtest 호출
- trial 지원 개선: 비어 있는 unittest.TestCase.runTest() 메서드를 수집하지 않음
- “python setup.py test”가 이제 pytest 자체에서도 동작함
- 내부/패키징 관련 부분 수정/개선:

  - test_nose.py의 예외 메시지 검사가 이제 python33에서도 통과함
  - issue206 - 전역 PYTHONDONTWRITEBYTECODE=1이 설정되어 있을 때도 동작하도록 test_assertrewrite.py 수정
  - pytest 자체 테스트를 실행하는 메인테이너에게 ignore-dirs 등의 설정이 올바르게 배포되도록 pytest 배포판에 tox.ini 추가

## 2.3.1 (2012-10-20)

- issue202 수정 - 회귀 수정: 픽스처 함수에서 “self”를 사용하는 것이 이제 예상대로 동작함(픽스처를 사용하는 테스트 메서드가 보는 것과 동일한 “self” 인스턴스임)
- pexpect가 freebsd* 시스템을 제대로 지원하지 않으므로(멈춤 발생) 해당 시스템에서 pexpect를 사용하는 테스트(대부분 test_pdb.py) 건너뜀
- –markers 출력에서 pytest.mark.* 사용법 도움말을 제공하는 웹 페이지로 연결.

## 2.3.0 (2012-10-19)

- issue202 수정 - 매개변수화된 테스트 함수의 자동 이름 개선
- issue139 수정 - funcarg 팩토리의 스코프 지정과 매개변수화를 직접 할 수 있는 @pytest.fixture를 도입했습니다.
- issue198 수정 - 일부 상황에서 경로 조작 문제로 인해 중첩된 디렉터리 구조의 windows32에서 conftest 픽스처를 찾지 못하던 문제
- issue193 수정 - 빈 매개변수 집합으로 매개변수화된 테스트 함수 건너뜀
- python3.3 호환성 수정. 대부분 이전에 딕셔너리 순서에 의존하던 보고 관련 부분입니다
- 리소스 및 매개변수화 setup에 따른 테스트 재정렬 도입. 일반적인 파일 순서보다 우선합니다
- issue185 수정 - time.time을 몽키패치해도 pytest가 실패하지 않음
- issue172 수정 - pytest.fixture로 데코레이트된 setup_module 함수의 중복 호출
- 테스트가 현재 작업 디렉터리를 변경하고 경로가 상대 경로인 경우 원래의 현재 작업 디렉터리를 기준으로 올바르게 구성되도록 junitxml=path 구성 수정.
- 올바른 “errno”를 반환하도록 “python setup.py test” 예제 수정
- issue165 수정 - 깨진 문서 링크를 수정하고 FAQ에 stackoverflow 언급
- 전체 세션이 비정상 종료되지 않도록 실패 표현을 터미널에 쓸 때 발생하는 유니코드 문제 포착
- xfail/skip 혼동 수정: skip의 경우 xfail/xpass 상태를 판단할 수 없으므로 이제 skip 마크나 명령형 pytest.skip이 xfail 마커보다 우선합니다. 함께 참고: <http://stackoverflow.com/questions/11105828/in-py-test-when-i-explicitly-skip-a-test-that-is-marked-as-xfail-how-can-i-get>
- 테스트 실행 헤더에 설치된 서드파티 플러그인을 항상 보고
- issue160 수정: xfail로 표시된 테스트의 setup이 실패하면 xpass가 아닌 xfail로 보고
- issue128 수정: capsys/capfd 사용 시 캡처된 출력 표시
- issue179 수정: 팩토리의 의존성 체인을 올바르게 표시
- 플러그인이 이미 등록되었거나 이름이 사용 중이면 pluginmanager.register(…)가 이제 ValueError를 발생시킴
- issue159 수정: <https://docs.pytest.org/en/6.0.1/faq.html> 개선. 특히 “마법”의 역사에 관한 내용을 개선하고 pytest-django, trial 및 unittest 통합도 언급합니다.
- request.keywords와 node.keywords를 쓰기 가능하게 함. 모든 하위 수집 노드가 키워드 값을 볼 수 있습니다. 키워드는 마커와 기타 정보를 담는 딕셔너리입니다.
- issue 178 수정: xml 바이너리 이스케이프를 이제 py.xml.raw로 감쌈
- issue 176 수정: python 수준에서 AssertionError를 서브클래스로 교체한 경우에도 내장 AssertionError를 올바르게 포착
- 정상적인 __code__ 객체를 제공하지 않는 특수한 전역 콜러블(예: mock.call)이 있어도 팩토리 탐색이 더 이상 실패하지 않음
- issue 182 수정: testdir.inprocess_run이 이제 전달된 플러그인을 고려함
- **issue 188 수정: python2에서 sys.exc_info가 비워져 있도록 보장**
    테스트를 호출하기 전에 적용됨
- issue 191 수정: unittest TestCase runTest 메서드 지원 추가
- issue 156 수정: monkeypatch가 클래스 수준 디스크립터를 올바르게 처리
- 보고 개선 사항:

  - pytest_report_header가 이제 “startdir”를 받으므로 startdir.bestrelpath(yourpath)를 사용하여 보기 좋은 상대 경로를 표시할 수 있음
  - 플러그인이 pytest_report_header와 pytest_sessionstart를 모두 구현할 수 있도록 허용(sessionstart가 먼저 호출됨).
  - 선택 해제된 항목이 없으면 선택 해제 이유 줄을 표시하지 않음
  - py.test -vv는 단언문 비교를 잘라내지 않고 모두 표시함

## 2.2.4 (2012-05-22)

- % 연산자가 포함된 재작성된 단언문의 오류 메시지 수정
- issue 126 수정: junitxml 바이너리 이스케이프에서 유효하지 않은 모든 xml 문자를 올바르게 일치시킴
- unittest 관련 문제 수정: 이제 @unittest.expectedFailure 마커가 올바르게 처리됩니다(@pytest.mark 마커도 사용할 수 있습니다)
- 확장된 distribute/setuptools 테스트 명령과의 통합 문서화
- issue 140 수정: setup/teardown_class에 대해 바인드된 클래스 메서드의 실제 함수를 올바르게 가져옴
- issue #141 수정: 종료된 paste.pocoo.org에서 bpaste.net으로 전환
- issue #143 수정: configure/sessionstart가 호출된 경우 항상 unconfigure/sessionfinish 호출
- issue #144 수정: 테스트 ID를 junitxml classname으로 변환하는 방식 개선
- distribute_setup.py를 0.6.27로 업그레이드

## 2.2.3 (2012-02-05)

- 업로드된 패키지에 필요한 파일만 포함하도록 수정

## 2.2.2 (2012-02-05)

- issue101 수정: unittest.TestCase 테스트 함수에 잘못된 인수를 사용하면 이제 더 나은 출력을 생성함
- issue102 수정: 테스트 디렉터리 이름이 변경되고 일부 pyc/__pycache__가 남아 있을 때 더 유용한 오류와 힌트 보고
- issue106 수정: 모듈, 클래스 및 함수 수준 등에서 parametrize를 여러 번 적용할 수 있도록 허용.
- issue107 수정: 세션 범위 종료 처리를 실제로 수행
- parametrize에서 간접 매개변수가 funcarg 이름인지 검사하지 않음
- monkeypatch funcarg에 chdir 메서드 추가
- monkeypatch undo를 두 번째로 호출할 때 발생하는 비정상 종료 수정
- issue115 수정: –collectonly가 초기 실패(누락된 파일/디렉터리)에도 견고하게 동작하도록 함
- “-qq –collectonly”는 이제 파일과 그 안의 테스트 수만 표시함
- “-q –collectonly”는 이제 테스트 ID를 표시함
- 분산 테스트에서도 동작하도록 테스트 보고서에 어트리뷰트를 추가하는 것을 허용(pytest-xdist 업그레이드는 필요 없음)

## 2.2.1 (2011-12-16)

- issue99 수정(pytest 및 py) - 이제 resultlog 사용 시 내부 오류가 더 나은 출력을 생성함 - pytest_internalerror 입력 인수를 정규화하여 수정했습니다.
- issue97 / 트레이스백 문제 수정(pytest 및 py) - 트레이스백을 조작하는 jinja2 및 cython과 함께 사용할 때의 트레이스백 출력 개선
- issue93 수정(pytest 및 pytest-xdist) - “지연된 teardown” 방지: 테스트 노드의 마지막 테스트가 이제 세션이 끝날 때까지 기다리지 않고 teardown을 바로 실행합니다. 훌륭한 보고와 피드백을 주신 Dave Hunt님께 감사드립니다. pytest_runtest_protocol 및 pytest_runtest_teardown 훅에서 이제 “nextitem”을 사용할 수 있으며, 이 값이 None이면 테스트 실행의 끝을 나타냅니다.
- 소스를 알 수 없는 수집 항목으로 인한 수집 비정상 종료 수정. Ralf Schmitt님께 감사드립니다(더 최신 pylib에 의존하여 수정)

## 2.2.0 (2011-11-18)

- issue90 수정: teardown 함수가 더 일찍 호출되도록 테스트 항목의 즉시 정리 도입.
- 여러 단계에 걸쳐, 따라서 서로 독립적인 플러그인과 위치에서 테스트 함수 인수를 매개변수화할 수 있게 해 주는 매우 강력한 metafunc.parametrize 함수 추가.
- 서로 다른 인수 값으로 테스트 함수를 쉽게 호출할 수 있는 @pytest.mark.parametrize 헬퍼 추가
- 테스트 시나리오를 간단히 이식한 예제와 새로운 parametrize 함수 및 데코레이터를 포함하여 “parametrize” 예제 페이지에 예제 추가.
- ini 파일이나 플러그인 훅을 통한 “pytest.mark.*” 헬퍼 등록 도입. 또한 등록되지 않은 마커를 오류로 취급하는 “–strict” 옵션을 도입하여 오타를 방지하고 테스트 스위트의 마커 집합을 잘 설명된 상태로 유지할 수 있게 합니다. <http://pytest.org/en/stable/how-to/mark.html> 및 해당 페이지의 링크에 있는 예제를 참고하십시오.
- issue50: 마커를 기준으로 테스트를 선택하는 “-m marker” 옵션을 도입했습니다(“-m”은 전체 마커에만 일치하고 and/or 의미 체계의 규칙이 더 명확하다는 점에서 ‘-k’보다 더 엄격하고 예측 가능한 버전입니다).
- 테스트 속도 최적화를 돕는 새 기능: 가장 느린 N개의 테스트 호출과 setup/teardown 메서드를 표시하는 –durations=N 옵션.
- issue87 수정: –pastebin이 이제 python3에서 동작함
- issue89 수정: doctest에서 예상치 못한 예외가 발생했을 때 –pdb가 더 합리적으로 동작
- FD가 누수되지 않도록 pytest 자체 테스트 스위트 수정 및 정리
- issue83 수정: 생성된 funcarg 목록으로 연결
- issue74 수정: pyarg 모듈 이름을 이제 imp.find_module의 거짓 양성에 대해 검사
- twisted/trial-11.1.0 사용 사례와의 호환성 수정
- Node.listchain 단순화
- py.xml에 의존하여 junitxml 출력 코드 단순화
- unittest 클래스와 함수의 skip 프로퍼티 지원 추가

## 2.1.3 (2011-10-18)

- issue79 수정: boolop의 일부 비교에서 단언문 재작성이 실패하던 문제
- 길이가 0인 인수를 올바르게 처리(예: pytest ‘’)
- issue67 수정 / junitxml에 이제 올바른 테스트 소요 시간이 포함됩니다. ronny님께 감사드립니다
- issue75 수정 / jython에서의 건너뛰기 테스트 실패 수정
- issue77 수정 / assertrepr_compare 훅을 테스트의 일부에만 적용할 수 있도록 허용

## 2.1.2 (2011-09-24)

- 일부 Python 버전에서 windows 줄바꿈이 있는 파일의 단언문 재작성 수정
- 패키지/모듈 이름에 의한 테스트 탐색(–pyargs) 개선. Florian Mayer님께 감사드립니다
- issue69 수정 / 일부 불리언 연산에 대한 단언문 재작성 수정
- issue68 수정 / 패키지가 이제 단언문 재작성과 함께 동작함
- issue66 수정: -O 옵션이 전달되면 다른 단언문 재작성 캐시 사용
- Jython에서는 단언문 재작성을 시도하지 않고 reinterp 사용

## 2.1.1

- issue64 수정 / pytest.set_trace가 이제 pytest_generate_tests 훅 안에서 동작함
- issue60 수정 / __pycache__ 생성과 관련된 오류 상황 수정
- issue63 수정 / ‘%’를 포함하는 문자열이 관련된 삽입에서의 단언문 재작성
- ** 인수가 있는 호출의 단언문 재작성 수정
- 바이트코드 생성이 비활성화된 경우 재작성된 모듈을 캐시하지 않음
- 읽기 전용 디렉터리에서의 단언문 재작성 수정
- issue59 수정: junitxml 출력에 system-out/err 태그 제공
- issue61 수정: 피연산자가 3개 이상인 불리언 연산의 단언문 재작성
- 이제 “cd doc ; make man”으로 man 페이지를 빌드할 수 있음

## 2.1.0 (2011-07-09)

- issue53 수정 - nose 스타일 setup 함수를 올바른 순서로 호출
- issue58 및 issue59 수정: 새로운 단언문 코드 수정
- Benjamin의 assertionrewrite 브랜치 병합: 이제 python 2.6 이상에서 테스트 모듈의 단언문은 테스트 모듈을 임포트하기 전에 AST를 재작성하고 pyc 파일을 저장하는 방식으로 처리됩니다. 자세한 내용은 doc/assert.txt를 참고하십시오.
- issue43 수정: 예상치 못한 예외에 대한 트레이스백 보고를 개선하여 doctest 개선
- issue47 수정: junitxml의 테스트 케이스 시간 출력이 이제 올바름
- issue48 수정: 예외를 일으키던 MarkInfo repr의 오타
- issue49 수정: 초기화가 부분적으로 실패할 때 혼란스러운 오류 방지
- issue44 수정: junitxml 파일 경로의 환경 변수/사용자 이름 확장
- pypy의 테스트 실행에서 releaselevel 정보 표시
- 더 나은 탐색과 PDF 생성을 위해 문서 페이지 재구성
- 세션 시작 중에 중단된 경우에도 KeyboardInterrupt 보고
- issue 35 수정 - PDF 문서 버전을 제공하고 색인 페이지에 다운로드 링크 제공

## 2.0.3 (2011-05-11)

- issue38 수정: 훅 호출, 특히 초기 configure/sessionstart 훅 호출의 트레이스백을 더 보기 좋게 개선
- junitxml 파일에서 건너뛴 이유/메타 정보가 누락되던 문제 수정. <http://lists.idyll.org/pipermail/testing-in-python/2011-March/003928.html> 을 통해 보고됨
- issue34 수정: object를 상속하며 이름에 “test” 접두사가 붙은 클래스의 수집 실패 방지.
- –genscript를 실제로 사용하지 않으면 genscript 플러그인에 zlib(및 기타 라이브러리)를 요구하지 않음.
- 건너뛰기 속도 향상(내부적으로 전체 트레이스백 표현을 만들지 않음)
- issue37 수정: junitxml 출력에서 유효하지 않은 문자 방지

## 2.0.2 (2011-03-09)

- issue32 대응 - 상대적 오버헤드를 줄여 매우 빠른 테스트 함수의 테스트 실행 속도 향상
- issue30 수정 - 확장된 xfail/skipif 처리 및 보고 개선. skip/xfail 표현식에 구문 오류가 있으면 이제 보기 좋은 오류 보고를 받을 수 있습니다.

  또한 이제 xfail/skipif 표현식에서 모듈 전역 변수에 접근할 수 있으므로 예를 들어 다음 코드가 동작합니다:

  ```python
  import pytest
  import mymodule
  @pytest.mark.skipif("mymodule.__version__[0] == "1")
  def test_function():
      pass
  ```

  모듈의 버전 문자열이 “1”로 시작하지 않으면 이 테스트 함수는 실행되지 않습니다. 불리언 표현식 대신 문자열을 지정하면 py.test가 테스트 실행을 요약할 때 어떤 조건으로 인해 테스트가 건너뛰어졌는지(또는 xfail되었는지) 의미 있는 정보를 보고할 수 있습니다.
- issue28 수정 - setup_method와 pytest_generate_tests가 함께 동작함. setup_method 픽스처 메서드가 이제 pytest_generate_tests 훅에서 생성된 테스트 함수 호출에 대해서도 호출됩니다.
- issue27 수정 - collectonly와 키워드 선택(-k)이 이제 함께 동작함. 또한 “py.test –collectonly -q”를 실행하면 이제 테스트 ID의 평면 목록을 얻을 수 있으며, 이를 py.test 명령줄에 붙여 넣어 특정 테스트를 실행할 수 있습니다.
- issue25 수정 - –pdb와 python3.2/인코딩 출력에서 보고된 문제 방지
- issue23 수정 - tmpdir 인수가 이제 Python3.2 및 WindowsXP에서 동작함. Python3.2부터 os.symlink가 지원될 수 있습니다. 더 최신 py 라이브러리 버전을 요구함으로써 py.path.local() 구현이 이를 반영합니다.
- 문서의 오타 수정(Victor Garcia, Brianna Laugher님께 감사드립니다). 문서의 일부를 검토해 주신 Laura Creighton님께도 특별히 감사드립니다.
- 클래스에 대한 상세 진행 상황 보고의 약간 잘못된 출력 수정(Amaury님께 감사드립니다)
- node.Class|Function 접근에 대한 사용 중단 경고를 더 정밀하게 표시(또는 방지)
- 트레이스백에서 표준 unittest 단언문 헬퍼 코드 제외(Ronny님께 감사드립니다)

## 2.0.1 (2011-02-07)

- 일찍 로드되는 conftest.py 파일이나 플러그인에서 logging 모듈을 사용하더라도 잘 동작하도록 초기 캡처를 개선하고 통합.
- 테스트 id에서 “()”를 생략할 수 있게 하여 Alfredo님의 멋진 pytest.vim 플러그인이 생성하는 것과 같은 일관된 테스트 id를 사용할 수 있습니다.
- issue12 수정 - “–version” 및 “–traceconfig” 사용 시 플러그인 버전을 표시하고 테스트 보고 헤더에 추가 정보를 넣는 방법도 문서화
- py>1.4.0을 요구하여 issue17(python3에서의 import-* 보고 문제) 수정(1.4.1에 포함될 예정)
- py 라이브러리의 단언문 해석을 개선하여 issue10(numpy 배열의 진릿값 검사) 수정
- issue15 수정: nose 호환성 테스트를 python3와 호환되도록 함(이제 nose-1.0이 python3을 지원하므로)
- conftest.py가 여러 하위 디렉터리에 있을 때 이를 무시하는 다소 의외의 “동일 conftest” 감지 제거.
- 단언문(“not in”) 개선. Floris Bruynooghe님께 감사드립니다
- “python -OO”에서 실행할 때의 동작/경고 개선(단언문과 독스트링이 꺼져 거짓 양성이 발생할 수 있음)
- 명령줄 인수를 동적으로 계산할 수 있도록 pytest_cmdline_processargs(args) 훅 도입. 이는 회귀를 수정합니다. 2.0 이전의 py.test에서는 conftest.py 파일에서 명령줄 옵션을 설정할 수 있었지만 pytest-2.0에서는 지금까지 ini 파일에서만 설정할 수 있었습니다.
- issue7 수정: doctest 모듈의 단언문 실패. doctest에서의 예상치 못한 실패가 이제 일반적으로 더 보기 좋게, 즉 doctest 실패 컨텍스트 안에서 표시됩니다.
- issue9 수정: xfail로 표시된 테스트의 setup/teardown 함수는 실패하면 xfail로 보고되지만 성공하면 xpass가 아니라 일반 통과로 보고됩니다. teardown_class/ teardown_module은 단일 테스트와 밀접하게 연결될 수 없으므로 이는 “직접적인” setup/teardown 호출에만 해당합니다.
- issue14 수정: 프로세스 종료 시 로깅 오류가 발생하지 않음
- tty가 아닌 환경에서의 “collecting” 출력 개선
- 내부 플러그인 등록과 –traceconfig 출력 개선
- 명령줄에서 플러그인을 막거나 등록 해제하는 메커니즘 도입. 참고: <http://pytest.org/en/stable/how-to/plugins.html#cmdunregister>
- resultlog 플러그인을 기본적으로 활성화
- 실행 전에 수집하는 의미 체계 때문에 yield 테스트가 pytest 1.3.4에서처럼 설정되지 않던 회귀를 수정했습니다. 다만 테스트 매개변수화의 권장되고 훨씬 깔끔한 방법은 여전히 “pytest_generate_tests” 메커니즘입니다. 문서를 참조하세요.

## 2.0.0 (2010-11-25)

- pytest-2.0은 이제 독립된 패키지이며 pylib-2.0에 의존합니다
- 새 기능: python -m pytest / python -m pytest.main 실행 가능
- 새로운 python 호출 방식: 일부 사용자 지정 플러그인을 일찍 로드하는 pytest.main(args, plugins).
- setup/teardown 의미 체계를 unittest 패키지에 맡겨 unittest 테스트 스위트를 더 호환되는 방식으로 실행하도록 노력했습니다. 또한 twisted/trial 및 Django 테스트도 실행하도록 노력했으며, 이제 기본적으로 작동할 것입니다.
- ini 스타일 파일로 설정 옵션을 지정하는 새로운 방법을 도입했으며, 기본적으로 setup.cfg와 tox.ini 파일을 검색합니다. 이전 방식(특정 환경 변수, 동적 conftest.py 읽기)은 제거되었습니다.
- 상세도를 낮추고 nose/unittest 스타일에 더 가까운 “점” 출력을 표시하는 새로운 “-q” 옵션을 추가했습니다.
- issue135 수정 - 마크가 이제 unittest 테스트 케이스에서도 작동합니다
- issue126 수정 - 캡처가 진행 중이더라도 테스트 실행 중에 PDB로 실행을 추적할 수 있도록 py.test.set_trace() 도입.
- issue123 수정 - py.test를 위한 새로운 “python -m py.test” 호출 방식(Python 2.5 이상 필요)
- issue124 수정 - 파일 디스크립터 1(stdout)에서 파일을 여는 테스트에 대해 보고가 더 견고하게 동작하도록 함.
- issue109 수정 - 형제 conftest.py 파일이 로드되지 않습니다. (그리고 Directory 수집기는 더 이상 해당 Directory의 conftest.py에서 사용자 지정할 수 없으며, 최소 한 단계 위에서 해야 합니다).
- (사용자 지정 가능한) 단언문 실패 표현을 도입하고 비교 및 기타 경우의 단언문 실패 출력을 개선 (Floris Bruynooghe)
- nose-plugin: setup/teardown 함수의 타입 시그니처 실패를 호출하지 않고 넘어가는 대신 그대로 전달 (Ed Singleton)
- py.test.collect.Directory 제거(수집 과정의 대대적인 리팩터링과 단순화에 따른 것)
- py.test 코어 코드를 크게 줄이고 함수/python 테스트를 자체 플러그인으로 이동
- issue88 수정(명령줄 인수로 사용자 지정 테스트 노드 찾기)
- ‘tmpdir’ 생성을 개선하여 이제 테스트 이름과 더 잘 연관되는 기본 이름을 생성합니다 (Ronny님께 감사드립니다)
- “xpass”(예기치 않은 통과) 테스트가 exitcode!=0을 유발하지 않음
- issue131 / issue60 수정 - 네임스페이스 패키지로 사용되는 __init__ 파일의 doctest 임포트
- issue93 수정 - conftest.py를 임포트하는 동안 stdout/stderr 캡처
- 버그 수정: unittest로 수집된 함수에도 이제 클래스/모듈 수준에서 “pytestmark”를 적용할 수 있음
- cached_setup 헬퍼에 “class” 수준을 사용하는 기능 추가
- 이상한 동작 수정: mark.* 객체가 이제 불변이며 새 인스턴스를 생성합니다

## 1.3.4 (2010-09-14)

- issue111 수정: windows용 설치 문서 개선
- issue119 수정: 모듈로서의 __init__.py에 대한 사용자 지정 수집 가능성 수정
- issue116 수정: –doctestmodules가 __init__.py 파일에서도 작동
- issue115 수정: 내부 예외 전달/포착/GeneratorExit 통합
- issue118 수정: cpython 표준 예외를 표시하기 위한 새로운 –tb=native

## 1.3.3 (2010-07-30)

- issue113 수정: 삼중 따옴표 문자열(및 아마도 다른 경우)의 단언문 표현 문제
- conftest 로딩이 동일한 내용의 conftest 파일이 이미 로드되었음을 감지하도록 하여, 예를 들어 Hudson이 만들 수 있는 중첩된 디렉터리 구조에서 예기치 않은 일을 방지합니다. 대부분의 경우 –confcutdir을 사용할 필요가 없어질 것입니다.
- win32의 터미널 색상 표시 수정 (보고해 주신 Michael Foord님께 감사드립니다)
- 이상한 동작 수정: 터미널 너비 감지가 stdin 대신 stdout에서 작동하도록 함 (보고해 주신 Armin Ronacher님께 감사드립니다)
- 모든 py/text 배포 파일의 줄 끝 공백 제거

## 1.3.2 (2010-07-08)

**새 기능**

- issue103 수정: py.test.raises를 컨텍스트 관리자로 도입. 예:

  ```python
  with py.test.raises(ZeroDivisionError):
      x = 0
      1 / x

  with py.test.raises(RuntimeError) as excinfo:
      call_something()

  # you may do extra checks on excinfo.value|type|traceback here
  ```

  (Ronny Pfannschmidt님께 감사드립니다)
- funcarg 팩토리가 이제 테스트 호출에 마커를 동적으로 적용할 수 있습니다. 예를 들어 팩토리가 실패가 예상되는 매개변수를 테스트에 제공하는 경우에 유용합니다:

  ```python
  def pytest_funcarg__arg(request):
      request.applymarker(py.test.mark.xfail(reason="flaky config"))
      ...

  def test_function(arg):
      ...
  ```
- 수집 및 임포트 오류에 대한 오류 보고를 개선했습니다. 더 일반적인 메커니즘을 활용한 것으로, 사용자 지정 테스트 항목/수집 노드에 대해 이제 `node.repr_failure(excinfo)`가 일관되게 호출되므로 이를 재정의하여 원하는 문자열 오류 표현을 반환할 수 있으며, 이는 (빨간색) 문자열로 보고됩니다.
- junitxml 파일의 모든 보고서 앞에 접두사를 붙이는 ‘–junitprefix=STR’ 옵션을 도입했습니다.

**버그 수정**

- 테스트와 특히 `pytest_recwarn` 플러그인을 Python2.7과 완전히 호환되도록 했습니다(`recwarn` funcarg를 사용하면 경고가 활성화되므로 python 버전에 관계없이 경고의 존재를 올바르게 확인할 수 있습니다).
- –pdb 개선: xfail된 테스트를 무시하고, TB 보고를 통합하며, 끝에서 실패를 다시 표시하지 않습니다.
- ** 연산자를 사용한 단언문 해석 수정 (Benjamin Peterson님께 감사드립니다)
- issue105 수정 - 실패하는 단언문과 같은 줄에 있는 할당 (Benjamin Peterson님께 감사드립니다)
- issue104 수정 - junitxml 플러그인에서 테스트 이름의 올바른 이스케이프 (익명 제보자께 감사드립니다)
- issue57 수정 - -f|–looponfail이 xpass하는 테스트에서 작동하도록 함 (Ronny님께 감사드립니다)
- issue92 수정 - collectonly 리포터와 –pastebin (Benjamin Peterson님께 감사드립니다)
- 고유한 파일 이름을 생성하도록 py.code.compile(source) 수정
- 코드 컴파일을 (재정의 가능한) Frame.eval 클래스로 미루어 PyPy의 단언문 재해석 문제를 수정했습니다. (Amaury Forgeot님께 감사드립니다)
- py.path.local.pyimport()가 디렉터리에서 작동하도록 수정
- py.path.local.mkdtemp 구현과 사용 간소화
- junitxml-filename을 표시할 때 빈 줄을 출력하지 않음
- py.path.local.remove에 선택적 불리언 매개변수 ignore_errors 추가
- win32/python2.4의 터미널 쓰기 수정
- py.process.cmdexec()가 이제 모든 python 버전에서 올바르게 인코딩된 유니코드 객체를 반환하도록 더 노력합니다
- Jython용으로도 일반 py.test/py.which 스크립트를 설치합니다. virtualenv 상황에서 표준 스크립트 경로를 얻는 데 도움이 됩니다
- path.bestrelpath(path)가 “.”을 반환하도록 했습니다. X.bestrelpath를 호출할 때 X는 디렉터리라고 가정한다는 점에 유의하세요.
- 초기 conftest 탐색이 “–” 접두사가 붙은 인수를 무시하도록 함
- 여러 CPU/여러 호스트 xdist 상황에서 사용할 때의 resultlog 플러그인 수정 (Jakub Gustak님께 감사드립니다)
- 일반 py.test 배포판에 분산 관련 코드를 두는 대신 분산 테스트 관련 보고를 xdist-plugin에서 수행
- Windows의 homedir 감지 수정
- distribute_setup.py 버전 0.6.13 제공

## 1.3.1 (2010-05-25)

**새 기능**

- issue91: 테스트를 실패가 예상되는 것으로 명령형으로 표시하는 새로운 py.test.xfail(reason) 헬퍼를 도입했습니다. setup 및 테스트 함수 안에서 사용할 수 있습니다. 특정 구성이 실패할 것으로 예상되는 매개변수화된 테스트에 특히 유용합니다. 이 경우 @py.test.mark.xfail을 사용하는 선언적 방식은 모든 구성을 xfail로 표시하므로 사용할 수 없습니다.
- issue102: NUM번 실패한 후 테스트 실행을 중지하는 새로운 –maxfail=NUM 옵션을 도입했습니다. 이는 ‘-x’ 또는 ‘–exitfirst’ 옵션을 일반화한 것으로, 해당 옵션은 이제 ‘–maxfail=1’과 동일합니다. ‘-x’와 ‘–maxfail’ 모두 이제 끝부분에 중단을 나타내는 줄도 출력합니다.
- issue89: py.test.mark 데코레이터를 클래스에 사용할 수 있게 하고(클래스 데코레이터는 python2.6에서 도입됨), 리스트를 지정하여 클래스/모듈 수준에서 여러 마커를 적용할 수 있게 했습니다.
- 진행 표시줄의 문자 보고 개선 및 정비: . 통과, f 실패한 테스트, s 건너뛴 테스트(참고: 의존성/플랫폼 불일치에만 사용), x xfail된 테스트(실패할 것으로 예상된 테스트), X xpass된 테스트(실패할 것으로 예상되었지만 통과한 테스트)

  ‘-r’ 확장 보고 옵션에 ‘fsxX’의 모든 조합을 사용할 수 있습니다. xfail/xpass 결과는 junitxml 출력에 건너뛴 테스트로 표시되며, 이로써 issue99도 수정됩니다.
- py.test.cmdline.main()이 SystemExit를 발생시키는 대신 종료 상태를 반환하도록 하고 여러 번 호출할 수 있게 했습니다. 물론 이를 위해서는 애플리케이션과 테스트가 제대로 정리(teardown)되고 전역 상태가 없어야 합니다.

**버그 수정**

- 트레이스백 표시 개선: - “–tb=short” 옵션의 보고를 개선하고 통합 - 테스트 모듈 임포트 중의 오류가 훨씬 짧아짐(–tb=short 스타일 사용) - raises가 더 짧고 관련성 높은 트레이스백을 표시 - –fulltrace가 이제 더 체계적으로 트레이스를 길게 만듦 / 잘라내기를 억제
- 사용자 지정 코드 객체를 만들던 이전의 다소 임시방편적인 방법 대신 python의 linecache.cache를 조작하여 raises 및 기타 동적으로 컴파일된 코드에 대한 지원을 개선했습니다. 이로써 이전에는 작동하지 않던 Jython과 PyPy에서도 매끄럽게 작동합니다.
- issue96 수정: 캡처가 Control-C 인터럽트에 더 잘 견디도록 했습니다(경쟁 상태를 피하기 위해 기반 캡처 기능을 상당히 리팩터링했습니다).
- 조건부 skipif/xfail 데코레이터의 연쇄 사용 수정 - 이제 여러 @py.test.mark.skipif(condition) 데코레이터를 사용하면 예상대로 작동하며, 어떤 조건 때문에 건너뛰었는지에 대한 구체적인 보고도 포함됩니다.
- issue95 수정: 일반적인 py.test 시작에 zlib이 필요하지 않도록 늦게 임포트합니다.
- issue94 수정: 잘못된 소스 코드에 대해 보고가 더 견고해지도록 함(그리고 내부적으로 예기치 않은 바이트 시퀀스를 표시할 때 더 주의함)

## 1.3.0 (2010-05-05)

- –report 옵션을 사용 중단하고 더 짧고 기억하기 쉬운 새로운 -r 옵션으로 대체합니다. ‘xfsX’ 문자의 임의 조합으로 구성된 문자열 인수를 받습니다. 이 문자들은 점으로 진행 상황을 출력할 때 보이는 단일 문자와 관련되며, 테스트 실행이 끝날 때 테스트마다 추가 줄을 출력합니다. 이 추가 줄은 특정 테스트를 다시 실행하기 위해 py.test 명령줄에 바로 붙여 넣을 수 있는 정확한 위치 또는 테스트 ID를 나타냅니다.
- 외부 플러그인이 새로운 pytest_addhooks(pluginmanager) 훅을 통해 새 훅을 등록할 수 있게 했습니다. 분산 테스트와 looponfail 테스트를 위한 pytest-xdist 플러그인의 새 릴리스에는 이 기능이 필요합니다.
- 프로젝트와 플러그인이 디렉터리 구조에 대한 제외 동작을 정의할 수 있는 새로운 pytest_ignore_collect(path, config) 훅을 추가했습니다. 예를 들어 conftest.py에 다음 메서드를 정의하면:

  ```python
  def pytest_ignore_collect(path):
      return path.check(link=1)
  ```

  심볼릭 링크된 디렉터리에 있는 테스트의 수집 시도조차 방지할 수 있습니다.
- 일치하는 테스트 모듈의 Module 수집 객체를 사용자 지정할 수 있는 새로운 pytest_pycollect_makemodule(path, parent) 훅.
- xfail 메커니즘 확장 및 개선: `@py.test.mark.xfail(run=False)`는 데코레이트된 테스트를 실행하지 않고, `@py.test.mark.xfail(reason="...")`는 xfail 요약에 사유 문자열을 출력하며, 명령줄에 `--runxfail`을 지정하면 사실상 xfail 마커를 무시합니다
- (이전에 내부용이던) 일반적으로 유용한 메서드 공개: py.io.get_terminal_with() -> 터미널 너비 반환 py.io.ansi_print(…) -> linux/win32에서 색상/굵은 텍스트 출력 py.io.saferepr(obj) -> 제한된 표현 문자열 반환
- 테스트 결과 관련 예외를 py.test.skip.Exception, py.test.raises.Exception 등으로 공개. 주로 특수한 결과 해석/조정을 수행하는 플러그인에 유용
- (issue85) ascii가 아닌 출력이 있는 테스트를 처리하도록 junitxml 플러그인 수정
- python3 호환성 수정/개선 (Benjamin Peterson님께 감사드립니다)
- jython/win32 조합이 작동하도록 하기 위한 수정. 단, jython2.5.1/win32는 명령줄 실행기를 제공하지 않습니다. <https://bugs.jython.org/issue1491> 을 참조하세요. 우회 방법은 pylib 설치 문서를 참조하세요.
- 유니코드 예외 값과 출력할 수 없는 객체의 처리 수정
- (issue87) assertionold 코드의 unboundlocal 오류 수정
- (issue86) looponfailing 문서 개선
- IO 캡처 개선: stdin 리디렉션 의사 파일에 이제 아무 일도 하지 않는(NOP) close() 메서드가 있음
- distribute_setup.py 버전 0.6.10 제공
- 새로운 capturelog 및 coverage 플러그인 링크 추가

## 1.2.0 (2010-01-18)

- “py.cleanup”의 사용법과 옵션 개선:

  ```python
  py.cleanup     # remove "*.pyc" and "*$py.class" (jython) files
  py.cleanup -e .swp -e .cache # also remove files with these extensions
  py.cleanup -s  # remove "build" and "dist" directory next to setup.py files
  py.cleanup -d  # also remove empty directories
  py.cleanup -a  # synonym for "-s -d -e 'pip-log.txt'"
  py.cleanup -n  # dry run, only show what would be removed
  ```
- 주어진 테스트 경로에서 사용 가능한 funcarg와 그 도움말 문자열(각 팩토리 함수의 독스트링)을 표시하는 새로운 옵션 “py.test –funcargs” 추가
- funcarg 조회가 실패하면 짧고 간결한 트레이스백 표시
- 점으로 시작하지 않는 첫 번째 수준 하위 디렉터리의 “conftest.py” 파일을 일찍 로드합니다. 테스트 관련 옵션을 `test` 하위 디렉터리에 편리하게 두고 접근하면서도 명령줄 옵션을 추가할 수 있습니다.
- issue67 수정: 새로운 초단축 트레이스백 출력 옵션. “–tb=line”은 실패한 각 (python) 테스트에 대해 파일 이름, 줄 번호, 실패 값을 나타내는 한 줄을 출력합니다
- issue78 수정: 해당 setup이 실패하더라도 항상 python 수준의 teardown 함수를 호출합니다. 여기에는 setup_module/class 함수 호출에 대한 개선도 포함됩니다. 이 함수들은 예외(Skipped 예외 포함)를 발생시키면 여러 번 호출되던 이전 동작과 달리 이제 한 번만 호출됩니다. 모든 예외는 다시 기록되어 해당 모듈/클래스 스코프의 모든 테스트와 연관됩니다.
- issue63 수정: 40열 미만은 잘못된 터미널 너비로 간주하고 기본값을 80으로 함
- raises 관련 오류에서 pdb 디버깅이 올바른 프레임에 있도록 수정
- 재귀 임포트가 불필요하게 임포트를 깨뜨릴 수 있던 문제를 수정하기 위해 apipkg.py 업데이트
- 플러그인 링크 수정

## 1.1.1 (2009-11-24)

- dist/looponfailing을 py.test 코어에서 별도로 릴리스되는 새로운 pytest-xdist 플러그인으로 옮겼습니다.
- 새로운 junitxml 플러그인: –junitxml=path는 예를 들어 Hudson CI 시스템에서 처리할 수 있는 junit 스타일 xml 파일을 생성합니다.
- 새 옵션: –genscript=path는 라이브러리를 설치할 필요가 없는 독립 실행형 py.test 스크립트를 생성합니다. Ralf Schmitt님께 감사드립니다.
- 새 옵션: –ignore는 지정된 경로가 수집되지 않도록 합니다. 여러 번 지정할 수 있습니다.
- 새 옵션: –confcutdir=dir은 py.test가 지정된 디렉터리를 기준으로 하는 conftest 파일만 고려하도록 합니다.
- 새 funcarg: “pytestconfig”는 명령줄 인수에 접근하기 위한 pytest config 객체이며 이제 테스트에서 쉽게 사용할 수 있습니다.
- Python3, python2.X, Jython, PyPy에 설치된 버전을 구분하기 위해 `py.test`와 `py.which`를 `-$VERSION` 접미사와 함께 설치합니다.
- 새로운 “pytestconfig” funcarg로 테스트 config 객체에 접근할 수 있음
- 새로운 “pytest_report_header” 훅은 테스트 실행 헤더에 표시할 추가 줄을 반환할 수 있습니다.
- (실험적) 테스트 컬렉션 내의 테스트를 직접 가리키는 “py.test path::name1::name2::…”를 허용합니다. 결국 “-k” 지정을 완전히 대체하는 방식으로 발전할 수도 있습니다.
- 플러그인 로딩 간소화: 순서는 이제 customize.html에 문서화된 대로 setuptools, ENV, 명령줄, conftest입니다. 또한 setuptools 진입점 이름이 표준 이름(“pytest_*”)으로 변환됩니다
- ‘capfd’가 필요하지만 os.dup이 없는 테스트를 자동으로 건너뜀
- 클래스에서도 pytest_generate_tests를 정의할 수 있게 함
- ‘disabled’ 어트리뷰트 사용을 사용 중단하고 pytestmark로 대체
- conftest.py 파일에서 Directory, Module, Class, Function 노드를 정의하는 것은 사용 중단되었습니다. 대신 pytest collect 훅을 사용하세요.
- 수집/항목 노드별 runtest/collect 훅은 정확히 일치하는 conftest.py 파일, 즉 항목의 파일 시스템 경로 바로 아래에 있는 파일에서만 호출됩니다
- 변경: 무언가를 반환하는 첫 번째 pytest_collect_directory 훅이 이제 이후 훅의 호출을 막습니다.
- 변경: figleaf 플러그인을 실행하려면 이제 –figleaf가 필요합니다. 또한 긴 명령줄 옵션을 조금 더 짧게 변경했습니다(py.test -h 참조).
- 변경: pytest doctest 플러그인이 이제 기본적으로 활성화되며, 파일 일치 패턴을 설정하는 새로운 옵션 –doctest-glob이 있습니다.
- 변경: 내부 py._* 헬퍼 변수를 제거하고 py._pydir만 유지
- 사용자 지정 pytest_runtest_setup 코드가 실패하여 캡처 설정 코드가 실행되지 못한 경우에도 견딜 수 있도록 캡처를 견고하게 했습니다.
- 기본 플러그인이 제공하는 py.test.* 헬퍼를 일찍 볼 수 있게 했습니다. pydoc과 대화형 세션 모두에서 투명하게 작동하며, 이런 환경에서도 이제 py.test.mark와 py.test.importorskip 등이 정상적으로 보입니다.
- 내부 플러그인 관리자 구조 단순화
- RootCollector 노드를 도입하여 내부 수집 트리 단순화
- “keyword=…”를 포함하는 호출을 만나는 assert 재해석 수정
- issue66 수정: 분산 테스트 중에 워커 노드에서 pytest_sessionstart 및 pytest_sessionfinish 훅을 호출하고, 모듈/세션 teardown 훅을 올바르게 보고합니다.
- issue65 수정: 원격에 execnet/py 라이브러리가 설치되어 있지 않은 경우의 분산 테스트를 올바르게 처리합니다.
- execnet을 사용할 수 없으면 일부 설치 테스트를 건너뜀
- 문서 수정, 내부 bin/ 스크립트 생성 수정

## 1.1.0 (2009-11-05)

- setuptools의 pkg_resources.iter_entry_points를 통한 ‘pytest11’ 진입점으로 자동 플러그인 등록 도입
- execnet >= 1.0.0b4에서 작동하도록 py.test 분산 테스트 수정
- 하위 호환성 향상을 위해 py.test.cmdline.main() 재도입
- svn 경로: svn 경로의 path.check(versioned=True) 버그를 수정하고, svn 경로에서 ‘%’를 허용하며, svnwc.update()가 1.0.x에서처럼 기본적으로 대화형 모드를 사용하도록 하고, 상호 작용을 막는 svnwc.update(interactive=False)를 추가했습니다.
- 배포 tarball이 테스트를 포함하고 pyc 파일은 포함하지 않도록 개선
- py.compat.* 접근에 대한 사용 중단 경고가 올바른 위치를 보고하도록 더 노력함

## 1.0.3

- 문서 조정 및 개선
- py.rest 도구와 내부 네임스페이스를 제거했습니다. 제대로 홍보된 적이 없으며 필요하면 이전 릴리스로 계속 사용할 수 있습니다. 관심이 있다면 독립된 도구로 되살릴 수도 있을 것 같습니다.
- issue48 및 issue59 수정: 임포트한 테스트 파일의 모듈이 해당 파일 경로에서 온 것이 아닌 것으로 보이면 Error를 발생시킵니다. 반복적으로 보고된 “같은 이름” 혼동을 방지합니다
- Ronny님의 nose 호환성 핵을 병합했습니다. 이제 nose 스타일의 setup_module() 및 setup() 함수가 지원됩니다
- 일반화된 py.test.mark 함수 마킹 도입
- 명령줄 그룹화 재배치 / 개선
- parser.addgroup을 사용 중단하고 옵션 그룹을 생성하는 getgroup으로 대체
- 건너뛴/xfail된 섹션의 표시를 제어할 수 있는 –report 명령줄 옵션 추가
- 일반화된 건너뛰기: 플랫폼 또는 sys 모듈 어트리뷰트를 기준으로 함수, 클래스, 모듈 수준에서 python 함수를 skipif 또는 xfail로 표시하는 새로운 방법.
- 위치 인수를 허용하도록 py.test.mark 데코레이터 확장
- 빈 디렉터리를 제거하는 “py.cleanup -d” 도입 및 테스트
- 이슈 #59 수정 - unittest 테스트 수집을 견고하게 함
- ApiModule에 __all__ 어트리뷰트를 추가하여 bpython/help 상호 작용이 작동하도록 하고 initpkg 정리
- pylib에 MIT 라이선스를 사용하고 일부 기여자 추가
- py.execnet 코드를 제거하고 모든 사용처를 ‘execnet’ 자체로 대체
- issue50 수정 - cached_setup이 이제 인수가 여러 개인 테스트 함수에 대해 기대에 더 맞게 캐시합니다.
- Jarko님의 수정 병합, 이슈 #45 및 #46
- py.lookup이 검색할 경로를 지정하는 기능 추가
- 아마도 분산 테스트와 teardown이 있는 “module” 스코프에서만 발생하는 funcarg cached_setup 버그를 수정했습니다.
- 코드베이스를 python3와 호환되도록 하기 위한 많은 수정과 변경이 있었습니다. 이를 도와주신 Benjamin Peterson님께 깊이 감사드립니다.
- >=2.3과 호환되도록 builtins 구현을 통합하고, 2와 3k 호환 코드를 유지하기 쉽게 하는 헬퍼 추가
- py.compat.doctest[|subprocess|](#id1152)textwrap|optparse 사용 중단
- py.magic.autopath 사용 중단, py/magic 디렉터리 제거
- pytest 단언문 처리를 py/code와 pytest_assertion 플러그인으로 옮기고, “–no-assert” 옵션을 추가했으며, py.magic 네임스페이스를 사용 중단하고 (더 적은 수의) py.code 네임스페이스로 대체했습니다.
- py/code 클래스와 파일 통합 및 정리
- py/misc 정리, 테스트를 bin-for-dist로 이동
- py.test의 monkeypatch funcarg에 delattr/delitem/delenv 메서드 도입
- py.log 구현을 통합하고 이전 방식을 제거했습니다.
- 텍스트/유니코드와 바이트 스트림을 구분하기 위한 py.io.TextIO 및 py.io.BytesIO 도입(사용 가능하면 기반이 되는 표준 라이브러리 io.* 사용)
- “unittest.py” 스타일 파일을 더 단순한 assert/직접 테스트 클래스 방식의 py.test/nosetests 스타일로 변환하는 py.unittest_convert 헬퍼 스크립트를 제공합니다. 이 스크립트는 Laura Creighton님이 작성했습니다.
- 내부 localpath 구현 단순화

## 1.0.2 (2009-08-27)

- fedora redhat 패키징을 계기로 드러난 패키징 문제를 수정했으며, tarball에 doc, examples, contrib 디렉터리도 추가했습니다.
- 새로운 django 플러그인의 문서 링크를 추가했습니다.

## 1.0.1 (2009-08-19)

- nose.SkipTest와 nose 스타일의 함수/메서드/제너레이터 setup/teardown을 처리하고 함수를 올바르게 보고하려고 하는 ‘pytest_nose’ 플러그인을 추가했습니다.
- sys.stdout/err에 대한 유니코드 쓰기 또는 인코딩된 문자열의 캡처가 더 잘 작동하며, 터미널 쓰기도 조정하여 windows와 linux 간에 어느 정도 통합했습니다.
- 문서 레이아웃과 내용을 크게 개선했습니다
- 모든 긴 이름의 명령줄 옵션에 대한 conftest.py / 환경 변수 이름과 일부 특수 conftest.py 변수를 표시하는 “–help-config” 옵션을 추가했습니다. 이에 맞춰 ‘conf_capture’ conftest 설정의 이름을 ‘option_capture’로 변경했습니다.
- 이슈 #27 수정: 명령줄에 지정된 수집할 수 없는 항목(예: pyc 파일)에 대한 보고 개선
- 이슈 #33 수정: –version 플래그 추가 (Benjamin Peterson님께 감사드립니다)
- 이슈 #32 수정: wcpath.status()에 “불완전한” 경로 지원 추가
- “Test” 접두사가 붙은 클래스에 __init__ 메서드가 있으면 더 이상 기본적으로 수집되지 *않습니다*
- monkeypatch setenv()가 이제 “prepend” 매개변수를 받습니다
- 수집 오류 트레이스백 보고 개선
- multicall 메커니즘과 플러그인 아키텍처를 단순화하고, 일부 내부 메서드와 인수 이름을 변경

## 1.0.0 (2009-08-04)

- 더 간결한 보고: 파일 시스템 경로를 현재 디렉터리에 상대적으로 표시하려고 함
- xfail 출력을 약간 개선

## 1.0.0b9 (2009-07-31)

- 테스트 setup의 최종 teardown을 깔끔하게 처리하고 보고
- py.path.svnwc().versioned()의 svn-1.6 호환성 문제 수정 (Wouter Vanden Hove님께 감사드립니다)
- setup/teardown 또는 수집 문제가 이제 ERROR로 표시되거나 진행 줄에 큰 “E”로 표시됩니다. 이들은 별도로 보고되고 집계됩니다.
- 분산 테스트: 로컬에서는 수집되지만 원격 측에서는 수집할 수 없는 테스트 항목을 올바르게 처리(대개 플랫폼/의존성 때문)
- py.test.mark API 단순화 - keyword 플러그인 문서 참조
- 로깅과의 통합 개선: 캡처가 이제 기본적으로 테스트 함수와 그 직전의 setup 및 직후의 teardown을 단일 스트림으로 캡처합니다
- capsys 및 capfd funcarg에 이제 readouterr() 및 close() 메서드가 있습니다(내부적으로 py.io.StdCapture/FD 객체가 사용되며, 이 객체에도 캡처된 out/err의 스냅샷을 반환하는 readouterr() 메서드가 추가되었습니다)
- 불리언을 반환하지 않는 비교에서 단언문 재해석이 더 잘 작동하도록 함(numpy에서 보고됨, maciej fijalkowski님께 감사드립니다)
- 테스트별 출력 캡처를 pytest_iocapture.py 플러그인으로 재작업하고 이에 따라 config 객체에서 캡처 코드 제거
- item.repr_failure(excinfo, outerr) 대신 item.repr_failure(excinfo)

## 1.0.0b8 (2009-07-22)

- pytest_unittest 플러그인이 이제 기본적으로 활성화됩니다
- pytest_keyboardinterrupt 훅을 도입하고 pytest_sessionfinish 훅을 개선했으며 테스트를 추가했습니다.
- 버그가 있는 logging 모듈 상호 작용(“이미 닫힌 파일 닫기”)을 우회합니다. 이를 드러내 주신 Sridhar Ratnakumar님께 감사드립니다.
- 플러그인이 “py.test.importorskip”을 사용하여 의존성을 임포트하는 경우, 테스트 프로세스를 종료하는 대신 경고만 표시합니다.
- 문서의 많은 개선: - funcargs 문서 개선, “provider” 대신 “factory”라는 용어 사용 - 새로운 발표/튜토리얼 문서 페이지 추가 - 다운로드 페이지 개선 - 플러그인 독스트링 개선 - 새로운 플러그인 페이지와 자동 문서 생성 스크립트 추가
- 부분적으로 실패하는 funcarg setup과 관련된 teardown 문제를 수정했습니다(보고해 주신 MrTopf님께 감사드립니다). 이제 “pytest_runtest_setup”이 실패하더라도 “pytest_runtest_teardown”이 항상 호출됩니다.
- py 모듈의 독스트링에 대한 doctest 출력을 조정했습니다. Radomir님께 감사드립니다.

## 1.0.0b7

- xfail을 데코레이트하는 방법이 두 가지가 되지 않도록 py.test.xfail의 이름을 py.test.mark.xfail로 되돌림
- 함수에 키워드를 설정하는 py.test.mark 데코레이터를 다시 추가(실제로 문서화되어 있었으므로 제거한 것은 좋지 않았음)
- request.cached_setup에 scope 인수가 있으므로 request.addfinalizer()에서 scope 인수를 제거합니다. TOOWTDI.
- 실패를 보고하기 전에 setup 마무리(finalization) 수행
- 테스트 함수에 func_code가 없는 것을 허용하고(#22) “-k”와 함수 키워드가 작동하도록 하는(#20) Andreas Kloeckner님의 패치를 수정하여 적용
- Daniel Peolzleithner님의 패치 적용 (이슈 #23)
- 이슈 #18 해결, multiprocessing.Manager()와 리디렉션의 충돌
- remote_exec 코드에서 __name__ == “__channelexec__”이 되도록 함

## 1.0.0b3 (2009-06-19)

- 플러그인 클래스가 제거되었습니다. 이제 conftest.py 또는 전역 pytest_*.py 파일에 훅을 직접 정의합니다.
- py.test.* 네임스페이스에 헬퍼를 직접 주입할 수 있는 새로운 pytest_namespace(config) 훅을 추가했습니다.
- 많은 훅을 문서화하고 개선
- 함수 인수와 잘 통합되는 pytest_generate_tests 훅을 통한 새로운 스타일의 생성형(generative) 테스트를 추가했습니다.

## 1.0.0b1

- 새로운 “funcarg” setup 방법을 도입했습니다. doc/test/funcarg.txt를 참조하세요
- 플러그인 아키텍처와 많은 새로운 py.test 플러그인을 도입했습니다. doc/test/plugins.txt를 참조하세요
- 테스트 메서드가 실행된 후 teardown_method가 호출되는 것이 이제 보장됩니다.
- 새 메서드: py.test.importorskip(mod,minversion)은 임포트하거나 py.test.skip()을 호출합니다
- 내부 py.test 아키텍처 전면 개편
- 함수 실행을 서브프로세스로 포크하고 결과를 돌려받을 수 있는 새로운 py.process.ForkedFunc 객체.

XXX 여기에 빠진 내용이 많음 XXX

## 0.9.2

- 설치와 메타데이터를 개선하고 새로운 setup.py를 만들었으며, 이제 setuptools/ez_setup을 기반으로 합니다(지원해 주신 Ralf Schmitt님께 감사드립니다).
- windows 환경에서 py.* 스크립트를 사용할 수 있게 하는 방법을 개선했으며, 이제 Scripts 디렉터리에 “.cmd” 파일로 추가됩니다.
- py.path.svnwc.status()가 이제 더 완전해졌으며 사용 가능하면 ‘svn’ 명령의 xml 출력을 사용합니다 (Guido Wesdorp)
- py.path.svn*이 svn 1.5에서 작동하도록 수정 (Chris Lamb)
- windows에서 경로가 상대적인지 확인할 때 normcase를 사용하도록 path.relto(otherpath) 메서드를 수정했습니다.
- py.test의 트레이스백을 편집기에서 더 잘 파싱할 수 있습니다(filenames:LINENO: MSG 규칙을 따름) (Osmo Salomaa님께 감사드립니다)
- javascript 생성 수정, “py.test –runbrowser”가 이제 더 안정적으로 작동할 것입니다
- 이전에 실수로 추가된 py.test.broken 및 py.test.notimplemented 헬퍼를 제거했습니다.
- 이제 py.__version__ 어트리뷰트가 있습니다

## 0.9.1

이것은 v0.9.1의 상당히 완전한 목록으로, 개발자를 위한 참조로 쓸 수 있습니다.

- py.path.svn url에서 + 기호 허용 [39106]
- py.test에서 excinfo가 없는 Failed 예외 지원 수정 [39340]
- py.misc.killproc에 Windows(및 os.kill을 지원하는 플랫폼)의 프로세스 종료 지원 추가 [39655]
- py.test에 생성형(generative) 테스트용 setup/teardown 추가 [40702]
- py.test에 FAILED TO LOAD MODULE 감지 추가 [40703, 40738, 40739]
- py.path에서 버전 관리되지 않는 파일의 wcpath에 .remove()를 호출할 때의 문제 수정 [44248]
- py.test의 일부 임포트 및 상속 문제 수정 [41480, 44648, 44655]
- pypy를 사용할 수 있지만 stackless가 없는 경우 greenlet 테스트 실행 실패 [45294]
- rsession 테스트의 작은 수정 [45295]
- py.test에서 2.5 타입 표현 관련 문제 수정 [45483, 45484]
- py.test에서 내부 보고 문제의 표시가 원자적으로 수행되도록 함 [45518]
- py.lookup 스크립트가 존재하지 않는 파일을 무시하도록 함 [45519]
- py.test의 예외 이름 생성 개선 [45535]
- execnet에서 더 적은 스레드를 사용하도록 함 [45539에서 병합]
- py.test에서 보고 문제의 원자적 표시에 필요하던 락 제거 [45545]
- execnet에서 전역 변수 제거 [45541, 45547]
- 정리 메커니즘을 리팩터링하고, 2.5에서 atexit가 호출되도록 setDaemon을 1로 설정 (py.execnet) [45548]
- py.execnet의 servemain에서 스레드를 조인할 때의 버그 수정 [45549]
- 더 이상 정확한 출력 형식에 의존하지 않도록 py.test.rsession 테스트 리팩터링 [45646]
- 테스트 결과에 repr() 사용 [45647]
- py.test.skip()에 ‘Reason’ 클래스 추가 [45648, 45649]
- py.test.collect의 불필요한 온전성 검사 일부 제거 [45655]
- Windows에서는 관리자만 사용할 수 있으므로 py.io.fdcapture에서 os.tmpfile() 사용을 피함 [45901]
- py.path.svnwc에 잠금 및 비재귀 커밋 지원 추가 [45994]
- CPython의 세그멘테이션 오류를 방지하기 위해 py.execnet에서 파일 잠금 [46010]
- py.path.svnurl에 export() 메서드 추가
- py.test의 -d -x 수정 [47277]
- py.path.svnwc의 인수 연결 문제 수정 [49423]
- 실패가 있을 때 코드 1로 종료하는 py.test 동작 복원 [49974]
- 대응하는 .txt 파일이 없는 html 파일에서 실패하지 않음 [50606]
- ‘utestconvert.py < input’ 수정 [50645]
- py.code.source의 코드 들여쓰기에 대한 작은 수정 [50755]
- _docgen.py 문서 빌드 수정 [51285]
- py.test에서 코드 블록의 소스 표현 검사 개선 [51292]
- py.path.svn* 객체에 인증 전달 지원 추가 [52000, 52001]
- Python 2.3을 지원하기 위해 py.apigen 테스트의 sorted() 호출을 제거하고 [].sort()로 대체 [52481]
