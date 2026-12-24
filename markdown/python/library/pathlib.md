<!-- 원문: https://docs.python.org/3.15/library/pathlib.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `pathlib` — 객체 지향 파일 시스템 경로

버전 3.4에 추가.

**소스 코드:** [Lib/pathlib/](https://github.com/python/cpython/tree/3.15/Lib/pathlib/)

---

이 모듈은 다른 운영 체제에 적합한 의미 체계를 가진 파일 시스템 경로를 나타내는 클래스를 제공합니다. 경로 클래스는 I/O 없이 순수한 계산 연산을 제공하는 [순수한 경로](#pure-paths)와 순수한 경로를 상속하지만, I/O 연산도 제공하는 [구상 경로](#concrete-paths)로 구분됩니다.

![Inheritance diagram showing the classes available in pathlib. The most basic class is PurePath, which has three direct subclasses: PurePosixPath, PureWindowsPath, and Path. Further to these four classes, there are two classes that use multiple inheritance: PosixPath subclasses PurePosixPath and Path, and WindowsPath subclasses PureWindowsPath and Path.](../../../python/_images/pathlib-inheritance.png)

이전에 이 모듈을 사용한 적이 없거나 어떤 클래스가 작업에 적합한지 확신이 없다면, [`Path`](#pathlib.Path "pathlib.Path")가 가장 적합할 가능성이 높습니다. 코드가 실행되는 플랫폼의 [구상 경로](#concrete-paths)를 인스턴스화 합니다.

순수한 경로는 특별한 경우에 유용합니다; 예를 들면:

1. 유닉스 기계에서 윈도우 경로를 조작하려고 할 때 (또는 그 반대). 유닉스에서 실행할 때는 [`WindowsPath`](#pathlib.WindowsPath "pathlib.WindowsPath")를 인스턴스화 할 수 없지만, [`PureWindowsPath`](#pathlib.PureWindowsPath "pathlib.PureWindowsPath")는 인스턴스화 할 수 있습니다.
2. 코드가 실제로 OS에 액세스하지 않고 경로만 조작한다는 확신이 필요할 때. 이 경우, 순수 클래스 중 하나를 인스턴스화 하면 OS 액세스 연산이 없어서 유용 할 수 있습니다.

더 보기

[**PEP 428**](https://peps.python.org/pep-0428/): pathlib 모듈 – 객체 지향 파일 시스템 경로.

더 보기

문자열에 대한 저수준 경로 조작을 위해, [`os.path`](os.path.md#module-os.path "os.path: Operations on pathnames.") 모듈을 사용할 수도 있습니다.

## 기본 사용

메인 클래스 임포트 하기:

```python
>>> from pathlib import Path
```

서브 디렉터리 나열하기:

```python
>>> p = Path('.')
>>> [x for x in p.iterdir() if x.is_dir()]
[PosixPath('.hg'), PosixPath('docs'), PosixPath('dist'),
 PosixPath('__pycache__'), PosixPath('build')]
```

이 디렉터리 트리에 있는 파이썬 소스 파일 나열하기:

```python
>>> list(p.glob('**/*.py'))
[PosixPath('test_pathlib.py'), PosixPath('setup.py'),
 PosixPath('pathlib.py'), PosixPath('docs/conf.py'),
 PosixPath('build/lib/pathlib.py')]
```

디렉터리 트리 내에서 탐색하기:

```python
>>> p = Path('/etc')
>>> q = p / 'init.d' / 'reboot'
>>> q
PosixPath('/etc/init.d/reboot')
>>> q.resolve()
PosixPath('/etc/rc.d/init.d/halt')
```

경로 속성 조회하기:

```python
>>> q.exists()
True
>>> q.is_dir()
False
```

파일 열기:

```python
>>> with q.open() as f: f.readline()
...
'#!/bin/bash\n'
```

## 예외

**exception pathlib.UnsupportedOperation**
  경로 객체에서 지원되지 않는 연산이 호출될 때 발생하는, [`NotImplementedError`](../builtins/exceptions.md#NotImplementedError "NotImplementedError")를 상속하는 예외.

  버전 3.13에 추가.

## 순수한 경로

순수한 경로 객체는 실제로 파일 시스템에 액세스하지 않는 경로 처리 연산을 제공합니다. 이 클래스에 액세스하는 방법에는 세 가지가 있으며, *플레이버(flavours)*라고도 부릅니다:

**class pathlib.PurePath(pathsegments*)**
  시스템의 경로 플레이버를 나타내는 일반 클래스 (인스턴스화 하면 [`PurePosixPath`](#pathlib.PurePosixPath "pathlib.PurePosixPath")나 [`PureWindowsPath`](#pathlib.PureWindowsPath "pathlib.PureWindowsPath")를 만듭니다):

  ```python
  >>> PurePath('setup.py')      # Running on a Unix machine
  PurePosixPath('setup.py')
  ```

  *pathsegments*의 각 요소는 경로 세그먼트를 나타내는 문자열이거나, 다른 경로 객체처럼 [`__fspath__()`](os.md#os.PathLike.__fspath__ "os.PathLike.__fspath__") 메서드가 문자열을 반환하는 [`os.PathLike`](os.md#os.PathLike "os.PathLike") 인터페이스를 구현하는 객체일 수 있습니다:

  ```python
  >>> PurePath('foo', 'some/path', 'bar')
  PurePosixPath('foo/some/path/bar')
  >>> PurePath(Path('foo'), Path('bar'))
  PurePosixPath('foo/bar')
  ```

  *pathsegments*가 비어 있거나 빈 문자열로만 구성되면, 현재 디렉터리가 가정됩니다:

  ```python
  >>> PurePath(), PurePath('')
  (PurePosixPath('.'), PurePosixPath('.'))
  ```

  세그먼트가 절대 경로이면, 이전의 모든 세그먼트가 무시됩니다 ([`os.path.join()`](os.path.md#os.path.join "os.path.join")처럼):

  ```python
  >>> PurePath('/etc', '/usr', 'lib64')
  PurePosixPath('/usr/lib64')
  >>> PureWindowsPath('c:/Windows', 'd:bar')
  PureWindowsPath('d:bar')
  ```

  윈도우에서는, 루트가 있는 상대 경로 세그먼트(예를 들어, `r'\foo'`)를 만날 때 드라이브가 재설정되지 않습니다:

  ```python
  >>> PureWindowsPath('c:/Windows', '/Program Files')
  PureWindowsPath('c:/Program Files')
  ```

  불필요한 슬래시와 단일 점은 축약되지만, 이중 점(`'..'`)과 선행 이중 슬래시(`'//'`)는 축약되지 않는데, 여러 가지 이유(예를 들어, 심볼릭 링크, UNC 경로)로 경로의 의미가 바뀔 수 있기 때문입니다:

  ```python
  >>> PurePath('foo//bar')
  PurePosixPath('foo/bar')
  >>> PurePath('//foo/bar')
  PurePosixPath('//foo/bar')
  >>> PurePath('foo/./bar')
  PurePosixPath('foo/bar')
  >>> PurePath('foo/../bar')
  PurePosixPath('foo/../bar')
  ```

  (나이브한 접근법은 `PurePosixPath('foo/../bar')`를 `PurePosixPath('bar')`와 동등하게 만드는데, `foo`가 다른 디렉터리에 대한 심볼릭 링크일 때는 잘못됩니다)

  순수한 경로 객체는 [`os.PathLike`](os.md#os.PathLike "os.PathLike") 인터페이스를 구현하여, 이 인터페이스가 허용되는 모든 위치에서 사용할 수 있습니다.

  버전 3.6에서 변경: [`os.PathLike`](os.md#os.PathLike "os.PathLike") 인터페이스에 대한 지원이 추가되었습니다.

**class pathlib.PurePosixPath(pathsegments*)**
  [`PurePath`](#pathlib.PurePath "pathlib.PurePath")의 서브 클래스, 이 경로 플레이버는 윈도우 이외의 파일 시스템 경로를 나타냅니다:

  ```python
  >>> PurePosixPath('/etc/hosts')
  PurePosixPath('/etc/hosts')
  ```

  *pathsegments*는 [`PurePath`](#pathlib.PurePath "pathlib.PurePath")와 유사하게 지정됩니다.

**class pathlib.PureWindowsPath(pathsegments*)**
  [`PurePath`](#pathlib.PurePath "pathlib.PurePath")의 서브 클래스, 이 경로 플레이버는 [UNC 경로](https://en.wikipedia.org/wiki/Path_(computing)#UNC)를 포함한 윈도우 파일 시스템 경로를 나타냅니다:

  ```python
  >>> PureWindowsPath('c:/', 'Users', 'Ximénez')
  PureWindowsPath('c:/Users/Ximénez')
  >>> PureWindowsPath('//server/share/file')
  PureWindowsPath('//server/share/file')
  ```

  *pathsegments*는 [`PurePath`](#pathlib.PurePath "pathlib.PurePath")와 유사하게 지정됩니다.

실행 중인 시스템과 관계없이, 이러한 모든 클래스를 인스턴스화 할 수 있는데, 시스템 호출을 수행하는 연산을 제공하지 않기 때문입니다.

### 일반 속성

경로는 불변이고 [해시 가능](../glossary.md#term-hashable)합니다. 같은 플레이버의 경로는 비교할 수 있고 순서를 매길 수 있습니다. 이러한 프로퍼티는 플레이버의 케이스 폴딩 의미를 존중합니다:

```python
>>> PurePosixPath('foo') == PurePosixPath('FOO')
False
>>> PureWindowsPath('foo') == PureWindowsPath('FOO')
True
>>> PureWindowsPath('FOO') in { PureWindowsPath('foo') }
True
>>> PureWindowsPath('C:') < PureWindowsPath('d:')
True
```

다른 플레이버의 경로는 다르다고 비교되며 대소 비교할 수 없습니다:

```python
>>> PureWindowsPath('foo') == PurePosixPath('foo')
False
>>> PureWindowsPath('foo') < PurePosixPath('foo')
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
TypeError: '<' not supported between instances of 'PureWindowsPath' and 'PurePosixPath'
```

### 연산자

슬래시 연산자는 [`os.path.join()`](os.path.md#os.path.join "os.path.join")처럼 자식 경로를 만드는 데 도움이 됩니다. 인자가 절대 경로이면, 이전 경로는 무시됩니다. 윈도우에서는, 인자가 루트가 있는 상대 경로(예를 들어, `r'\foo'`)일 때 드라이브가 재설정되지 않습니다:

```python
>>> p = PurePath('/etc')
>>> p
PurePosixPath('/etc')
>>> p / 'init.d' / 'apache2'
PurePosixPath('/etc/init.d/apache2')
>>> q = PurePath('bin')
>>> '/usr' / q
PurePosixPath('/usr/bin')
>>> p / '/an_absolute_path'
PurePosixPath('/an_absolute_path')
>>> PureWindowsPath('c:/Windows', '/Program Files')
PureWindowsPath('c:/Program Files')
```

경로 객체는 [`os.PathLike`](os.md#os.PathLike "os.PathLike")을 구현하는 객체가 허용되는 모든 곳에서 사용할 수 있습니다:

```python
>>> import os
>>> p = PurePath('/etc')
>>> os.fspath(p)
'/etc'
```

경로의 문자열 표현은 원시 파일 시스템 경로 자체(네이티브 형식으로, 예를 들어 윈도우에서 역 슬래시)로, 파일 경로를 문자열로 받아들이는 모든 함수에 전달할 수 있습니다:

```python
>>> p = PurePath('/etc')
>>> str(p)
'/etc'
>>> p = PureWindowsPath('c:/Program Files')
>>> str(p)
'c:\\Program Files'
```

마찬가지로, 경로에 대해 [`bytes`](../builtins/stdtypes.md#bytes "bytes")를 호출하면 [`os.fsencode()`](os.md#os.fsencode "os.fsencode")로 인코딩된 바이트열 객체로 원시 파일 시스템 경로를 제공합니다:

```python
>>> bytes(p)
b'/etc'
```

참고

[`bytes`](../builtins/stdtypes.md#bytes "bytes") 호출은 유닉스에서만 권장됩니다. 윈도우에서, 유니코드 형식이 파일 시스템 경로의 규범적(canonical) 표현입니다.

### 개별 부분에 액세스하기

경로의 개별 “부분”(구성 요소)에 액세스하려면, 다음 프로퍼티를 사용하십시오:

**PurePath.parts**
  경로의 다양한 구성 요소로의 액세스를 제공하는 튜플:

  ```python
  >>> p = PurePath('/usr/bin/python3')
  >>> p.parts
  ('/', 'usr', 'bin', 'python3')

  >>> p = PureWindowsPath('c:/Program Files/PSF')
  >>> p.parts
  ('c:\\', 'Program Files', 'PSF')
  ```

  (드라이브와 로컬 루트가 단일 부분으로 다시 그룹화되는 방식에 유의하십시오)

### 메서드와 프로퍼티

[`parent`](#pathlib.PurePath.parent "pathlib.PurePath.parent"), [`name`](#pathlib.PurePath.name "pathlib.PurePath.name"), [`stem`](#pathlib.PurePath.stem "pathlib.PurePath.stem"), [`suffix`](#pathlib.PurePath.suffix "pathlib.PurePath.suffix") 프로퍼티는 경로의 서로 다른 부분을 설명합니다. 예를 들어, 다음과 같을 때:

```python
>>> p = PurePosixPath('/srv/holy/grail.tar.gz')
```

![For p = PurePosixPath('/srv/holy/grail.tar.gz'), p.parent is PurePosixPath('/srv/holy'), p.name is 'grail.tar.gz', p.stem is 'grail.tar', and p.suffix is '.gz'.](../../../python/_images/pathlib-parts.svg)

스템은 마지막 접미사만 제외합니다: 이 예에서는, `.tar`를 포함합니다.

순수한 경로는 다음과 같은 메서드와 프로퍼티를 제공합니다:

**PurePath.parser**
  저수준 경로 구문 분석과 결합에 사용되는 [`os.path`](os.path.md#module-os.path "os.path: Operations on pathnames.") 모듈의 구현: `posixpath`나 `ntpath`입니다.

  버전 3.13에 추가.

**PurePath.drive**
  드라이브 문자나 이름을 나타내는 문자열, 있다면:

  ```python
  >>> PureWindowsPath('c:/Program Files/').drive
  'c:'
  >>> PureWindowsPath('/Program Files/').drive
  ''
  >>> PurePosixPath('/etc').drive
  ''
  ```

  UNC 공유도 드라이브로 간주합니다:

  ```python
  >>> PureWindowsPath('//host/share/foo.txt').drive
  '\\\\host\\share'
  ```

**PurePath.root**
  (로컬이나 글로벌) 루트를 나타내는 문자열, 있다면:

  ```python
  >>> PureWindowsPath('c:/Program Files/').root
  '\\'
  >>> PureWindowsPath('c:Program Files/').root
  ''
  >>> PurePosixPath('/etc').root
  '/'
  ```

  UNC 공유에는 항상 루트가 있습니다:

  ```python
  >>> PureWindowsPath('//host/share').root
  '\\'
  ```

  경로가 세 개 이상의 연속된 슬래시로 시작하면, [`PurePosixPath`](#pathlib.PurePosixPath "pathlib.PurePosixPath")는 이를 축약합니다:

  ```python
  >>> PurePosixPath('//etc').root
  '//'
  >>> PurePosixPath('///etc').root
  '/'
  >>> PurePosixPath('////etc').root
  '/'
  ```

  참고

  이 동작은 *The Open Group Base Specifications Issue 6*, 단락 [4.11 Pathname Resolution](https://pubs.opengroup.org/onlinepubs/009695399/basedefs/xbd_chap04.html#tag_04_11)을 준수합니다:

  *“두 개의 연속된 슬래시로 시작하는 경로명은 구현에서 정의한 방식으로 해석될 수 있지만, 세 개 이상의 선행 슬래시는 단일 슬래시로 취급해야 한다.”*

**PurePath.anchor**
  드라이브와 루트의 이어 붙이기:

  ```python
  >>> PureWindowsPath('c:/Program Files/').anchor
  'c:\\'
  >>> PureWindowsPath('c:Program Files/').anchor
  'c:'
  >>> PurePosixPath('/etc').anchor
  '/'
  >>> PureWindowsPath('//host/share').anchor
  '\\\\host\\share\\'
  ```

**PurePath.parents**
  경로의 논리적 조상에 대한 액세스를 제공하는 불변 시퀀스:

  ```python
  >>> p = PureWindowsPath('c:/foo/bar/setup.py')
  >>> p.parents[0]
  PureWindowsPath('c:/foo/bar')
  >>> p.parents[1]
  PureWindowsPath('c:/foo')
  >>> p.parents[2]
  PureWindowsPath('c:/')
  ```

  버전 3.10에서 변경: parents 시퀀스는 이제 [슬라이스](../glossary.md#term-slice)와 음수 인덱스 값을 지원합니다.

**PurePath.parent**
  경로의 논리적 부모:

  ```python
  >>> p = PurePosixPath('/a/b/c/d')
  >>> p.parent
  PurePosixPath('/a/b/c')
  ```

  앵커나 빈 경로를 넘어갈 수 없습니다:

  ```python
  >>> p = PurePosixPath('/')
  >>> p.parent
  PurePosixPath('/')
  >>> p = PurePosixPath('.')
  >>> p.parent
  PurePosixPath('.')
  ```

  참고

  이것은 순수한 어휘(lexical) 연산이라서, 다음과 같이 동작합니다:

  ```python
  >>> p = PurePosixPath('foo/..')
  >>> p.parent
  PurePosixPath('foo')
  ```

  임의의 파일 시스템 경로를 위로 탐색하려면, 심볼릭 링크를 결정하고 `".."` 구성 요소를 제거하기 위해 먼저 [`Path.resolve()`](#pathlib.Path.resolve "pathlib.Path.resolve")를 호출하는 것이 좋습니다.

**PurePath.name**
  드라이브와 루트를 제외하고, 마지막 경로 구성 요소를 나타내는 문자열, 있다면:

  ```python
  >>> PurePosixPath('my/library/setup.py').name
  'setup.py'
  ```

  UNC 드라이브 이름은 고려되지 않습니다:

  ```python
  >>> PureWindowsPath('//some/share/setup.py').name
  'setup.py'
  >>> PureWindowsPath('//some/share').name
  ''
  ```

**PurePath.suffix**
  마지막 구성 요소의 점으로 구분된 마지막 부분 (있다면):

  ```python
  >>> PurePosixPath('my/library/setup.py').suffix
  '.py'
  >>> PurePosixPath('my/library.tar.gz').suffix
  '.gz'
  >>> PurePosixPath('my/library').suffix
  ''
  ```

  이것을 일반적으로 파일 확장자라고 합니다.

  버전 3.14에서 변경: 단일 점(”`.`”)은 유효한 접미사로 간주합니다.

**PurePath.suffixes**
  경로의 접미사 리스트, 종종 파일 확장자라고 합니다:

  ```python
  >>> PurePosixPath('my/library.tar.gar').suffixes
  ['.tar', '.gar']
  >>> PurePosixPath('my/library.tar.gz').suffixes
  ['.tar', '.gz']
  >>> PurePosixPath('my/library').suffixes
  []
  ```

  버전 3.14에서 변경: 단일 점(”`.`”)은 유효한 접미사로 간주합니다.

**PurePath.stem**
  suffix가 없는, 마지막 경로 구성 요소:

  ```python
  >>> PurePosixPath('my/library.tar.gz').stem
  'library.tar'
  >>> PurePosixPath('my/library.tar').stem
  'library'
  >>> PurePosixPath('my/library').stem
  'library'
  ```

  버전 3.14에서 변경: 단일 점(”`.`”)은 유효한 접미사로 간주합니다.

**PurePath.as_posix()**
  슬래시(`/`)가 있는 경로의 문자열 표현을 반환합니다:

  ```python
  >>> p = PureWindowsPath('c:\\windows')
  >>> str(p)
  'c:\\windows'
  >>> p.as_posix()
  'c:/windows'
  ```

**PurePath.is_absolute()**
  경로가 절대적인지 아닌지를 반환합니다. 루트와 (플레이버가 허락하면) 드라이브가 모두 있으면 경로를 절대적이라고 간주합니다:

  ```python
  >>> PurePosixPath('/a/b').is_absolute()
  True
  >>> PurePosixPath('a/b').is_absolute()
  False

  >>> PureWindowsPath('c:/a/b').is_absolute()
  True
  >>> PureWindowsPath('/a/b').is_absolute()
  False
  >>> PureWindowsPath('c:').is_absolute()
  False
  >>> PureWindowsPath('//some/share').is_absolute()
  True
  ```

**PurePath.is_relative_to(*other*)**
  이 경로가 *other* 경로에 상대적인지를 반환합니다.

  ```python
  >>> p = PurePath('/etc/passwd')
  >>> p.is_relative_to('/etc')
  True
  >>> p.is_relative_to('/usr')
  False
  ```

  이 메서드는 문자열 기반입니다; 파일 시스템에 액세스하지도 않고 “`..`” 세그먼트를 특별히 취급하지도 않습니다. 다음 코드는 동등합니다:

  ```python
  >>> u = PurePath('/usr')
  >>> u == p or u in p.parents
  False
  ```

  버전 3.9에 추가.

  Deprecated since version 3.12, removed in version 3.14: 추가 인자를 전달하는 것은 폐지되었습니다; 제공되면, *other*와 결합합니다.

**PurePath.joinpath(pathsegments*)**
  이 메서드를 호출하는 것은 경로를 주어진 각 *pathsegments*와 차례로 결합하는 것과 동등합니다:

  ```python
  >>> PurePosixPath('/etc').joinpath('passwd')
  PurePosixPath('/etc/passwd')
  >>> PurePosixPath('/etc').joinpath(PurePosixPath('passwd'))
  PurePosixPath('/etc/passwd')
  >>> PurePosixPath('/etc').joinpath('init.d', 'apache2')
  PurePosixPath('/etc/init.d/apache2')
  >>> PureWindowsPath('c:').joinpath('/Program Files')
  PureWindowsPath('c:/Program Files')
  ```

**PurePath.full_match(*pattern*, *, *case_sensitive=None*)**
  제공된 글로브 스타일 패턴과 이 경로를 일치시킵니다. 일치하면 `True`를, 그렇지 않으면 `False`를 반환합니다. 예를 들어:

  ```python
  >>> PurePath('a/b.py').full_match('a/*.py')
  True
  >>> PurePath('a/b.py').full_match('*.py')
  False
  >>> PurePath('/a/b/c.py').full_match('**/*.py')
  True
  >>> PurePath('/a/b/c.py').full_match('/a/**')
  True
  ```

  위의 예와 같이 “`/**`”로 끝나는 패턴은 `full_match`에 전달될 때 예상과 다를 수 있습니다. “`**`”는 0개의 세그먼트와 일치할 수 있지만, “`.../**`”는 일치하려면 구분자가 필요합니다. 따라서 “`/a/**`”는 경로 “`/a`”와 일치하지 않습니다. [`PurePath`](#pathlib.PurePath "pathlib.PurePath")는 후행 슬래시를 삭제하므로, 이 패턴은 “`/a/`”와도 일치하지 않습니다.

  ```python
  >>> PurePath('/a').full_match('/a/**')
  False
  >>> PurePath('/a/').full_match('/a/**')
  False
  ```

  더 보기

  [패턴 언어](#pathlib-pattern-language) 설명서.

  다른 메서드와 마찬가지로, 대소 문자를 구분할지는 플랫폼 기본값을 따릅니다:

  ```python
  >>> PurePosixPath('b.py').full_match('*.PY')
  False
  >>> PureWindowsPath('b.py').full_match('*.PY')
  True
  ```

  이 동작을 재정의하려면 *case_sensitive*를 `True`나 `False`로 설정하세요.

  버전 3.13에 추가.

**PurePath.match(*pattern*, *, *case_sensitive=None*)**
  제공된 비 재귀적 글로브 스타일 패턴과 이 경로를 일치시킵니다. 일치하면 `True`를, 그렇지 않으면 `False`를 반환합니다.

  이 메서드는 [`full_match()`](#pathlib.PurePath.full_match "pathlib.PurePath.full_match")와 비슷하지만, 빈 패턴은 허용되지 않고 ([`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다), 재귀 와일드카드 “`**`”는 지원되지 않으며 (비 재귀 “`*`”처럼 작동합니다), 상대 패턴이 제공되면, 오른쪽부터 일치가 수행됩니다:

  ```python
  >>> PurePath('a/b.py').match('*.py')
  True
  >>> PurePath('/a/b/c.py').match('b/*.py')
  True
  >>> PurePath('/a/b/c.py').match('a/*.py')
  False
  ```

  버전 3.12에서 변경: *pattern* 매개 변수는 [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

  버전 3.12에서 변경: *case_sensitive* 매개 변수가 추가되었습니다.

**PurePath.relative_to(*other*, *walk_up=False*)**
  *other*가 나타내는 경로를 기준으로 한 이 경로의 상대 버전을 계산합니다. 불가능하면, [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다:

  ```python
  >>> p = PurePosixPath('/etc/passwd')
  >>> p.relative_to('/')
  PurePosixPath('etc/passwd')
  >>> p.relative_to('/etc')
  PurePosixPath('passwd')
  >>> p.relative_to('/usr')
  Traceback (most recent call last):
    File "<stdin>", line 1, in <module>
    File "pathlib.py", line 941, in relative_to
      raise ValueError(error_message.format(str(self), str(formatted)))
  ValueError: '/etc/passwd' is not in the subpath of '/usr' OR one path is relative and the other is absolute.
  ```

  *walk_up*이 거짓(기본값)이면, 경로는 *other*로 시작해야 합니다. 인자가 참이면, 상대 경로를 형성하기 위해 `..` 항목이 추가될 수 있습니다. 서로 다른 드라이브를 참조하는 경로와 같은 다른 모든 경우에는, [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다.:

  ```python
  >>> p.relative_to('/usr', walk_up=True)
  PurePosixPath('../etc/passwd')
  >>> p.relative_to('foo', walk_up=True)
  Traceback (most recent call last):
    File "<stdin>", line 1, in <module>
    File "pathlib.py", line 941, in relative_to
      raise ValueError(error_message.format(str(self), str(formatted)))
  ValueError: '/etc/passwd' is not on the same drive as 'foo' OR one path is relative and the other is absolute.
  ```

  경고

  이 함수는 [`PurePath`](#pathlib.PurePath "pathlib.PurePath")의 일부이며 문자열로 작동합니다. 하부 파일 구조를 확인하거나 액세스하지 않습니다. 이는 경로에 심볼릭 링크가 없다고 가정하므로 *walk_up* 옵션에 영향을 줄 수 있습니다; 필요하면 먼저 [`resolve()`](#pathlib.Path.resolve "pathlib.Path.resolve")를 호출하여 심볼릭 링크를 결정하세요.

  버전 3.12에서 변경: *walk_up* 매개 변수가 추가되었습니다 (이전 동작은 `walk_up=False`와 같습니다).

  Deprecated since version 3.12, removed in version 3.14: 추가 위치 인자를 전달하는 것은 폐지되었습니다; 제공되면, *other*와 결합합니다.

**PurePath.with_name(*name*)**
  [`name`](#pathlib.PurePath.name "pathlib.PurePath.name")이 변경된 새 경로를 반환합니다. 원래 경로에 이름(name)이 없으면 ValueError가 발생합니다:

  ```python
  >>> p = PureWindowsPath('c:/Downloads/pathlib.tar.gz')
  >>> p.with_name('setup.py')
  PureWindowsPath('c:/Downloads/setup.py')
  >>> p = PureWindowsPath('c:/')
  >>> p.with_name('setup.py')
  Traceback (most recent call last):
    File "<stdin>", line 1, in <module>
    File "/home/antoine/cpython/default/Lib/pathlib.py", line 751, in with_name
      raise ValueError("%r has an empty name" % (self,))
  ValueError: PureWindowsPath('c:/') has an empty name
  ```

**PurePath.with_stem(*stem*)**
  [`stem`](#pathlib.PurePath.stem "pathlib.PurePath.stem")이 변경된 새 경로를 반환합니다. 원래 경로에 이름(name)이 없으면, ValueError가 발생합니다:

  ```python
  >>> p = PureWindowsPath('c:/Downloads/draft.txt')
  >>> p.with_stem('final')
  PureWindowsPath('c:/Downloads/final.txt')
  >>> p = PureWindowsPath('c:/Downloads/pathlib.tar.gz')
  >>> p.with_stem('lib')
  PureWindowsPath('c:/Downloads/lib.gz')
  >>> p = PureWindowsPath('c:/')
  >>> p.with_stem('')
  Traceback (most recent call last):
    File "<stdin>", line 1, in <module>
    File "/home/antoine/cpython/default/Lib/pathlib.py", line 861, in with_stem
      return self.with_name(stem + self.suffix)
    File "/home/antoine/cpython/default/Lib/pathlib.py", line 851, in with_name
      raise ValueError("%r has an empty name" % (self,))
  ValueError: PureWindowsPath('c:/') has an empty name
  ```

  버전 3.9에 추가.

**PurePath.with_suffix(*suffix*)**
  [`suffix`](#pathlib.PurePath.suffix "pathlib.PurePath.suffix")가 변경된 새 경로를 반환합니다. 원래 경로에 접미사(suffix)가 없으면, 새 *suffix*가 대신 추가됩니다. *suffix*가 빈 문자열이면, 원래 접미사가 제거됩니다:

  ```python
  >>> p = PureWindowsPath('c:/Downloads/pathlib.tar.gz')
  >>> p.with_suffix('.bz2')
  PureWindowsPath('c:/Downloads/pathlib.tar.bz2')
  >>> p = PureWindowsPath('README')
  >>> p.with_suffix('.txt')
  PureWindowsPath('README.txt')
  >>> p = PureWindowsPath('README.txt')
  >>> p.with_suffix('')
  PureWindowsPath('README')
  ```

  버전 3.14에서 변경: 단일 점(”`.`”)은 유효한 접미사로 간주합니다. 이전 버전에서는, 단일 점이 제공되면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생했습니다.

**PurePath.with_segments(pathsegments*)**
  주어진 *pathsegments*를 결합하여 같은 형의 새 경로 객체를 만듭니다. 이 메서드는 [`parent`](#pathlib.PurePath.parent "pathlib.PurePath.parent")와 [`relative_to()`](#pathlib.PurePath.relative_to "pathlib.PurePath.relative_to")에서와 같이 파생 경로가 만들어질 때마다 호출됩니다. 서브 클래스는 이 메서드를 재정의하여 파생 경로에 정보를 전달할 수 있습니다, 예를 들어:

  ```python
  from pathlib import PurePosixPath

  class MyPath(PurePosixPath):
      def __init__(self, *pathsegments, session_id):
          super().__init__(*pathsegments)
          self.session_id = session_id

      def with_segments(self, *pathsegments):
          return type(self)(*pathsegments, session_id=self.session_id)

  etc = MyPath('/etc', session_id=42)
  hosts = etc / 'hosts'
  print(hosts.session_id)  # 42
  ```

  버전 3.12에 추가.

## 구상 경로

구상 경로는 순수한 경로 클래스의 서브 클래스입니다. 후자가 제공하는 연산 외에도, 경로 객체에 대해 시스템 호출을 수행하는 메서드도 제공합니다. 구상 경로를 인스턴스화 하는 세 가지 방법이 있습니다:

**class pathlib.Path(pathsegments*)**
  [`PurePath`](#pathlib.PurePath "pathlib.PurePath")의 서브 클래스, 이 클래스는 시스템의 경로 플레이버의 구상 경로를 나타냅니다 (인스턴스화 하면 [`PosixPath`](#pathlib.PosixPath "pathlib.PosixPath")나 [`WindowsPath`](#pathlib.WindowsPath "pathlib.WindowsPath")를 만듭니다):

  ```python
  >>> Path('setup.py')
  PosixPath('setup.py')
  ```

  *pathsegments*는 [`PurePath`](#pathlib.PurePath "pathlib.PurePath")와 유사하게 지정됩니다.

**class pathlib.PosixPath(pathsegments*)**
  [`Path`](#pathlib.Path "pathlib.Path")와 [`PurePosixPath`](#pathlib.PurePosixPath "pathlib.PurePosixPath")의 서브 클래스, 이 클래스는 윈도우 이외의 구상 파일 시스템 경로를 나타냅니다:

  ```python
  >>> PosixPath('/etc/hosts')
  PosixPath('/etc/hosts')
  ```

  *pathsegments*는 [`PurePath`](#pathlib.PurePath "pathlib.PurePath")와 유사하게 지정됩니다.

  버전 3.13에서 변경: 윈도우에서 [`UnsupportedOperation`](#pathlib.UnsupportedOperation "pathlib.UnsupportedOperation")을 발생시킵니다. 이전 버전에서는, 대신 [`NotImplementedError`](../builtins/exceptions.md#NotImplementedError "NotImplementedError")가 발생했습니다.

**class pathlib.WindowsPath(pathsegments*)**
  [`Path`](#pathlib.Path "pathlib.Path")와 [`PureWindowsPath`](#pathlib.PureWindowsPath "pathlib.PureWindowsPath")의 서브 클래스, 이 클래스는 구상 윈도우 파일 시스템 경로를 나타냅니다:

  ```python
  >>> WindowsPath('c:/', 'Users', 'Ximénez')
  WindowsPath('c:/Users/Ximénez')
  ```

  *pathsegments*는 [`PurePath`](#pathlib.PurePath "pathlib.PurePath")와 유사하게 지정됩니다.

  버전 3.13에서 변경: 비 윈도우 플랫폼에서 [`UnsupportedOperation`](#pathlib.UnsupportedOperation "pathlib.UnsupportedOperation")을 발생시킵니다. 이전 버전에서는, 대신 [`NotImplementedError`](../builtins/exceptions.md#NotImplementedError "NotImplementedError")가 발생했습니다.

여러분의 시스템에 해당하는 클래스 플레이버만 인스턴스화 할 수 있습니다 (호환되지 않는 경로 플레이버에 대한 시스템 호출을 허용하면 응용 프로그램에서 버그나 실패가 발생할 수 있습니다):

```python
>>> import os
>>> os.name
'posix'
>>> Path('setup.py')
PosixPath('setup.py')
>>> PosixPath('setup.py')
PosixPath('setup.py')
>>> WindowsPath('setup.py')
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
  File "pathlib.py", line 798, in __new__
    % (cls.__name__,))
UnsupportedOperation: cannot instantiate 'WindowsPath' on your system
```

시스템 호출이 실패하면 (예를 들어 경로가 존재하지 않기 때문에) 일부 구상 경로 메서드가 [`OSError`](../builtins/exceptions.md#OSError "OSError")를 발생시킬 수 있습니다.

### URI 구문 분석과 생성

구상 경로 객체는 [**RFC 8089**](https://datatracker.ietf.org/doc/html/rfc8089.html)를 준수하는 ‘file’ URI로부터 만들거나, 그러한 URI로 나타낼 수 있습니다.

참고

file URI는 [파일 시스템 인코딩](os.md#filesystem-encoding)이 다른 기계 간에 이식성이 없습니다.

**classmethod Path.from_uri(*uri*)**
  ‘file’ URI를 구문 분석하여 새 경로 객체를 반환합니다. 예를 들어:

  ```python
  >>> p = Path.from_uri('file:///etc/hosts')
  PosixPath('/etc/hosts')
  ```

  윈도우에서는, URI에서 DOS 장치와 UNC 경로를 구문 분석할 수 있습니다:

  ```python
  >>> p = Path.from_uri('file:///c:/windows')
  WindowsPath('c:/windows')
  >>> p = Path.from_uri('file://server/share')
  WindowsPath('//server/share')
  ```

  여러 변형 형식이 지원됩니다:

  ```python
  >>> p = Path.from_uri('file:////server/share')
  WindowsPath('//server/share')
  >>> p = Path.from_uri('file://///server/share')
  WindowsPath('//server/share')
  >>> p = Path.from_uri('file:c:/windows')
  WindowsPath('c:/windows')
  >>> p = Path.from_uri('file:/c|/windows')
  WindowsPath('c:/windows')
  ```

  URI가 `file:`로 시작하지 않거나, 구문 분석된 경로가 절대 경로가 아니면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다.

  버전 3.13에 추가.

  버전 3.14에서 변경: URL 기관(authority)이 로컬 호스트 이름과 일치하면 버려집니다. 그렇지 않고, 기관이 비어 있지 않고 `localhost`도 아니면, 윈도우에서는 (이전과 같이) UNC 경로가 반환되고, 다른 플랫폼에서는 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다.

**Path.as_uri()**
  경로를 ‘file’ URI로 나타냅니다. 경로가 절대 경로가 아니면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다.

  ```pycon
  >>> p = PosixPath('/etc/passwd')
  >>> p.as_uri()
  'file:///etc/passwd'
  >>> p = WindowsPath('c:/Windows')
  >>> p.as_uri()
  'file:///c:/Windows'
  ```

  Deprecated since version 3.14, will be removed in version 3.19: [`Path`](#pathlib.Path "pathlib.Path") 대신 [`PurePath`](#pathlib.PurePath "pathlib.PurePath")에서 이 메서드를 호출하는 것은 가능하지만 폐지되었습니다. 이 메서드는 [`os.fsencode()`](os.md#os.fsencode "os.fsencode")를 사용하므로 엄밀히 말해 순수하지 않습니다.

### 경로 확장과 결정

**classmethod Path.home()**
  사용자의 홈 디렉터리를 나타내는 새 경로 객체를 반환합니다 (`~` 구문을 사용하는 [`os.path.expanduser()`](os.path.md#os.path.expanduser "os.path.expanduser")가 반환하는 것과 같습니다). 홈 디렉터리를 결정할 수 없으면, [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")가 발생합니다.

  ```python
  >>> Path.home()
  PosixPath('/home/antoine')
  ```

  버전 3.5에 추가.

**Path.expanduser()**
  [`os.path.expanduser()`](os.path.md#os.path.expanduser "os.path.expanduser")에서 반환된 것처럼, 확장된 `~`와 `~user` 구문이 있는 새 경로를 반환합니다. 홈 디렉터리를 결정할 수 없으면, [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")가 발생합니다.

  ```python
  >>> p = PosixPath('~/films/Monty Python')
  >>> p.expanduser()
  PosixPath('/home/eric/films/Monty Python')
  ```

  버전 3.5에 추가.

**classmethod Path.cwd()**
  현재 디렉터리를 나타내는 새 경로 객체를 반환합니다. [`os.getcwd()`](os.md#os.getcwd "os.getcwd")가 반환하는 것과 유사합니다:

  ```python
  >>> Path.cwd()
  PosixPath('/home/antoine/pathlib')
  ```

**Path.absolute()**
  정규화나 심볼릭 링크 결정 없이 경로를 절대 경로로 만듭니다. 새 경로 객체를 반환합니다:

  ```python
  >>> p = Path('tests')
  >>> p
  PosixPath('tests')
  >>> p.absolute()
  PosixPath('/home/antoine/pathlib/tests')
  ```

**Path.resolve(*strict=False*)**
  심볼릭 링크를 결정하여, 경로를 절대적으로 만듭니다. 새로운 경로 객체가 반환됩니다:

  ```python
  >>> p = Path()
  >>> p
  PosixPath('.')
  >>> p.resolve()
  PosixPath('/home/antoine/pathlib')
  ```

  “`..`” 구성 요소도 제거됩니다 (이것이 이렇게 하는 유일한 메서드입니다):

  ```python
  >>> p = Path('docs/../setup.py')
  >>> p.resolve()
  PosixPath('/home/antoine/pathlib/setup.py')
  ```

  경로가 존재하지 않거나 심볼릭 링크 루프를 만났고, *strict*가 `True`이면, [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다. *strict*가 `False`이면, 경로는 가능한 한 결정되고 나머지는 존재하는지 확인하지 않고 추가됩니다.

  버전 3.6에서 변경: *strict* 매개 변수가 추가되었습니다 (3.6 이전의 동작은 strict입니다).

  버전 3.13에서 변경: 심볼릭 링크 루프는 다른 에러처럼 취급됩니다: 엄격 모드에서는 [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생하고, 엄격하지 않은 모드에서는 예외가 발생하지 않습니다. 이전 버전에서는, *strict* 값과 관계없이 [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")가 발생했습니다.

**Path.readlink()**
  심볼릭 링크가 가리키는 경로를 반환합니다 ([`os.readlink()`](os.md#os.readlink "os.readlink")가 반환하는 것과 유사합니다):

  ```python
  >>> p = Path('mylink')
  >>> p.symlink_to('setup.py')
  >>> p.readlink()
  PosixPath('setup.py')
  ```

  버전 3.9에 추가.

  버전 3.13에서 변경: [`os.readlink()`](os.md#os.readlink "os.readlink")를 사용할 수 없으면 [`UnsupportedOperation`](#pathlib.UnsupportedOperation "pathlib.UnsupportedOperation")을 발생시킵니다. 이전 버전에서는, [`NotImplementedError`](../builtins/exceptions.md#NotImplementedError "NotImplementedError")가 발생했습니다.

### 파일 유형과 상태 조회

버전 3.8에서 변경: [`exists()`](#pathlib.Path.exists "pathlib.Path.exists"), [`is_dir()`](#pathlib.Path.is_dir "pathlib.Path.is_dir"), [`is_file()`](#pathlib.Path.is_file "pathlib.Path.is_file"), [`is_mount()`](#pathlib.Path.is_mount "pathlib.Path.is_mount"), [`is_symlink()`](#pathlib.Path.is_symlink "pathlib.Path.is_symlink"), [`is_block_device()`](#pathlib.Path.is_block_device "pathlib.Path.is_block_device"), [`is_char_device()`](#pathlib.Path.is_char_device "pathlib.Path.is_char_device"), [`is_fifo()`](#pathlib.Path.is_fifo "pathlib.Path.is_fifo"), [`is_socket()`](#pathlib.Path.is_socket "pathlib.Path.is_socket")은 이제 OS 수준에서 표현할 수 없는 문자가 포함된 경로에 대해 예외를 발생시키는 대신 `False`를 반환합니다.

버전 3.14에서 변경: 위에 주어진 메서드는 이제 운영 체제에서 [`OSError`](../builtins/exceptions.md#OSError "OSError") 예외를 발생시키는 대신 `False`를 반환합니다. 이전 버전에서는, 일부 종류의 `OSError` 예외는 발생하고, 다른 종류는 억제되었습니다. 새 동작은 [`os.path.exists()`](os.path.md#os.path.exists "os.path.exists"), [`os.path.isdir()`](os.path.md#os.path.isdir "os.path.isdir") 등과 일관됩니다. 예외를 억제하지 않고 파일 상태를 가져오려면 [`stat()`](#pathlib.Path.stat "pathlib.Path.stat")을 사용하세요.

**Path.stat(*, *follow_symlinks=True*)**
  [`os.stat()`](os.md#os.stat "os.stat")처럼, 이 경로에 대한 정보를 포함하는 [`os.stat_result`](os.md#os.stat_result "os.stat_result") 객체를 반환합니다. 결과는 이 메서드를 호출할 때마다 조회됩니다.

  이 메서드는 일반적으로 심볼릭 링크를 따릅니다; 심볼릭 링크를 stat 하려면 `follow_symlinks=False` 인자를 추가하거나, [`lstat()`](#pathlib.Path.lstat "pathlib.Path.lstat")을 사용하세요.

  ```python
  >>> p = Path('setup.py')
  >>> p.stat().st_size
  956
  >>> p.stat().st_mtime
  1327883547.852554
  ```

  버전 3.10에서 변경: *follow_symlinks* 매개 변수가 추가되었습니다.

**Path.lstat()**
  [`Path.stat()`](#pathlib.Path.stat "pathlib.Path.stat")과 비슷하지만, 경로가 심볼릭 링크를 가리키면, 대상이 아닌 심볼릭 링크의 정보를 반환합니다.

**Path.exists(*, *follow_symlinks=True*)**
  경로가 기존 파일이나 디렉터리를 가리키면 `True`를, 경로가 유효하지 않거나 액세스할 수 없거나 없으면 `False`를 반환합니다. 이러한 경우를 구별하려면 [`Path.stat()`](#pathlib.Path.stat "pathlib.Path.stat")을 사용하세요.

  이 메서드는 일반적으로 심볼릭 링크를 따릅니다; 심볼릭 링크가 존재하는지 확인하려면, `follow_symlinks=False` 인자를 추가하세요.

  ```python
  >>> Path('').exists()  # The current directory.
  True
  >>> Path('.').exists()
  True
  >>> Path('setup.py').exists()
  True
  >>> Path('/etc').exists()
  True
  >>> Path('nonexistentfile').exists()
  False
  ```

  버전 3.12에서 변경: *follow_symlinks* 매개 변수가 추가되었습니다.

**Path.is_file(*, *follow_symlinks=True*)**
  경로가 일반 파일을 가리키면 `True`를 반환합니다. 경로가 유효하지 않거나 액세스할 수 없거나 없거나, 일반 파일이 아닌 다른 것을 가리키면 `False`가 반환됩니다. 이러한 경우를 구별하려면 [`Path.stat()`](#pathlib.Path.stat "pathlib.Path.stat")을 사용하세요.

  이 메서드는 일반적으로 심볼릭 링크를 따릅니다; 심볼릭 링크를 제외하려면, `follow_symlinks=False` 인자를 추가하세요.

  버전 3.13에서 변경: *follow_symlinks* 매개 변수가 추가되었습니다.

**Path.is_dir(*, *follow_symlinks=True*)**
  경로가 디렉터리를 가리키면 `True`를 반환합니다. 경로가 유효하지 않거나 액세스할 수 없거나 없거나, 디렉터리가 아닌 다른 것을 가리키면 `False`가 반환됩니다. 이러한 경우를 구별하려면 [`Path.stat()`](#pathlib.Path.stat "pathlib.Path.stat")을 사용하세요.

  이 메서드는 일반적으로 심볼릭 링크를 따릅니다; 디렉터리에 대한 심볼릭 링크를 제외하려면, `follow_symlinks=False` 인자를 추가하세요.

  버전 3.13에서 변경: *follow_symlinks* 매개 변수가 추가되었습니다.

**Path.is_symlink()**
  심볼릭 링크가 깨졌더라도, 경로가 심볼릭 링크를 가리키면 `True`를 반환합니다. 경로가 유효하지 않거나 액세스할 수 없거나 없거나, 심볼릭 링크가 아닌 다른 것을 가리키면 `False`가 반환됩니다. 이러한 경우를 구별하려면 [`Path.stat()`](#pathlib.Path.stat "pathlib.Path.stat")을 사용하세요.

**Path.is_junction()**
  경로가 정션을 가리키면 `True`를, 다른 유형의 파일이면 `False`를 반환합니다. 현재 윈도우만 정션을 지원합니다.

  버전 3.12에 추가.

**Path.is_mount()**
  경로가 *마운트 지점(mount point)*이면 `True`를 반환합니다: 다른 파일 시스템이 마운트된 파일 시스템의 지점. POSIX에서, 이 함수는 *path*의 부모 `path/..`가 *path*와 다른 장치에 있는지, 또는 `path/..`와 *path*가 같은 장치에서 같은 i-노드를 가리키는지 확인합니다 — 이것은 모든 유닉스와 POSIX 변형에서 마운트 지점을 감지해야 합니다. 윈도우에서, 마운트 지점은 드라이브 문자 루트(예를 들어 `c:\`), UNC 공유(예를 들어 `\\server\share`) 또는 마운트된 파일 시스템 디렉터리로 간주합니다.

  버전 3.7에 추가.

  버전 3.12에서 변경: 윈도우 지원이 추가되었습니다.

**Path.is_socket()**
  경로가 유닉스 소켓을 가리키면 `True`를 반환합니다. 경로가 유효하지 않거나 액세스할 수 없거나 없거나, 유닉스 소켓이 아닌 다른 것을 가리키면 `False`가 반환됩니다. 이러한 경우를 구별하려면 [`Path.stat()`](#pathlib.Path.stat "pathlib.Path.stat")을 사용하세요.

**Path.is_fifo()**
  경로가 FIFO를 가리키면 `True`를 반환합니다. 경로가 유효하지 않거나 액세스할 수 없거나 없거나, FIFO가 아닌 다른 것을 가리키면 `False`가 반환됩니다. 이러한 경우를 구별하려면 [`Path.stat()`](#pathlib.Path.stat "pathlib.Path.stat")을 사용하세요.

**Path.is_block_device()**
  경로가 블록 장치를 가리키면 `True`를 반환합니다. 경로가 유효하지 않거나 액세스할 수 없거나 없거나, 블록 장치가 아닌 다른 것을 가리키면 `False`가 반환됩니다. 이러한 경우를 구별하려면 [`Path.stat()`](#pathlib.Path.stat "pathlib.Path.stat")을 사용하세요.

**Path.is_char_device()**
  경로가 문자 장치를 가리키면 `True`를 반환합니다. 경로가 유효하지 않거나 액세스할 수 없거나 없거나, 문자 장치가 아닌 다른 것을 가리키면 `False`가 반환됩니다. 이러한 경우를 구별하려면 [`Path.stat()`](#pathlib.Path.stat "pathlib.Path.stat")을 사용하세요.

**Path.samefile(*other_path*)**
  이 경로가 *other_path*와 같은 파일을 가리키는지를 반환합니다. *other_path*는 Path 객체이거나 문자열일 수 있습니다. 의미는 [`os.path.samefile()`](os.path.md#os.path.samefile "os.path.samefile")과 [`os.path.samestat()`](os.path.md#os.path.samestat "os.path.samestat")과 유사합니다.

  어떤 이유로 파일에 액세스할 수 없으면 [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생할 수 있습니다.

  ```python
  >>> p = Path('spam')
  >>> q = Path('eggs')
  >>> p.samefile(q)
  False
  >>> p.samefile('spam')
  True
  ```

  버전 3.5에 추가.

**Path.info**
  파일 유형 정보 조회를 지원하는 [`PathInfo`](#pathlib.types.PathInfo "pathlib.types.PathInfo") 객체. 이 객체는 결과를 캐시 하는 메서드를 노출하여, 파일 유형에 따라 분기할 때 필요한 시스템 호출 수를 줄이는 데 도움이 될 수 있습니다. 예를 들어:

  ```python
  >>> p = Path('src')
  >>> if p.info.is_symlink():
  ...     print('symlink')
  ... elif p.info.is_dir():
  ...     print('directory')
  ... elif p.info.exists():
  ...     print('something else')
  ... else:
  ...     print('not found')
  ...
  directory
  ```

  경로가 [`Path.iterdir()`](#pathlib.Path.iterdir "pathlib.Path.iterdir")에서 생성되었으면, 이 어트리뷰트는 부모 디렉터리를 스캔하여 얻은 파일 유형에 대한 일부 정보로 초기화됩니다. 단순히 [`Path.info`](#pathlib.Path.info "pathlib.Path.info")에 액세스하는 것만으로는 파일 시스템 조회가 수행되지 않습니다.

  최신 정보를 가져오려면, 이 어트리뷰트의 메서드보다 [`Path.is_dir()`](#pathlib.Path.is_dir "pathlib.Path.is_dir"), [`is_file()`](#pathlib.Path.is_file "pathlib.Path.is_file"), [`is_symlink()`](#pathlib.Path.is_symlink "pathlib.Path.is_symlink")를 호출하는 것이 가장 좋습니다. 캐시를 재설정하는 방법은 없습니다; 대신 `p = Path(p)`를 통해 정보 캐시가 비어 있는 새 경로 객체를 만들 수 있습니다.

  버전 3.14에 추가.

### 파일을 읽고 쓰기

**Path.open(*mode='r'*, *buffering=-1*, *encoding=None*, *errors=None*, *newline=None*)**
  내장 [`open()`](../builtins/functions.md#open "open") 함수처럼, 경로가 가리키는 파일을 엽니다:

  ```python
  >>> p = Path('setup.py')
  >>> with p.open() as f:
  ...     f.readline()
  ...
  '#!/usr/bin/env python3\n'
  ```

**Path.read_text(*encoding=None*, *errors=None*, *newline=None*)**
  가리키는 파일의 디코딩된 내용을 문자열로 반환합니다:

  ```python
  >>> p = Path('my_text_file')
  >>> p.write_text('Text file contents')
  18
  >>> p.read_text()
  'Text file contents'
  ```

  파일이 열린 다음에 닫힙니다. 선택적 매개 변수는 [`open()`](../builtins/functions.md#open "open")과 같은 의미입니다.

  버전 3.5에 추가.

  버전 3.13에서 변경: *newline* 매개 변수가 추가되었습니다.

**Path.read_bytes()**
  가리키는 파일의 바이너리 내용을 바이트열 객체로 반환합니다:

  ```python
  >>> p = Path('my_binary_file')
  >>> p.write_bytes(b'Binary file contents')
  20
  >>> p.read_bytes()
  b'Binary file contents'
  ```

  버전 3.5에 추가.

**Path.write_text(*data*, *encoding=None*, *errors=None*, *newline=None*)**
  가리키는 파일을 텍스트 모드로 열고, *data*를 쓴 다음, 파일을 닫습니다:

  ```python
  >>> p = Path('my_text_file')
  >>> p.write_text('Text file contents')
  18
  >>> p.read_text()
  'Text file contents'
  ```

  같은 이름의 기존 파일을 덮어씁니다. 선택적 매개 변수는 [`open()`](../builtins/functions.md#open "open")에서와 같은 의미입니다.

  버전 3.5에 추가.

  버전 3.10에서 변경: *newline* 매개 변수가 추가되었습니다.

**Path.write_bytes(*data*)**
  가리키는 파일을 바이너리 모드로 열고, *data*를 쓴 다음, 파일을 닫습니다:

  ```python
  >>> p = Path('my_binary_file')
  >>> p.write_bytes(b'Binary file contents')
  20
  >>> p.read_bytes()
  b'Binary file contents'
  ```

  같은 이름의 기존 파일을 덮어씁니다.

  버전 3.5에 추가.

### 디렉터리 읽기

**Path.iterdir()**
  경로가 디렉터리를 가리킬 때, 디렉터리 내용의 경로 객체를 산출합니다:

  ```python
  >>> p = Path('docs')
  >>> for child in p.iterdir(): child
  ...
  PosixPath('docs/conf.py')
  PosixPath('docs/_templates')
  PosixPath('docs/make.bat')
  PosixPath('docs/index.rst')
  PosixPath('docs/_build')
  PosixPath('docs/_static')
  PosixPath('docs/Makefile')
  ```

  자식은 임의의 순서로 산출되며, 특수 항목 `'.'`과 `'..'`는 포함되지 않습니다. 이터레이터를 만든 후 파일이 디렉터리에서 제거되거나 추가되면, 해당 파일에 대한 경로 객체가 포함되는지는 지정되지 않습니다.

  경로가 디렉터리가 아니거나 달리 액세스할 수 없으면, [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다.

**Path.glob(*pattern*, *, *case_sensitive=None*, *recurse_symlinks=False*)**
  이 경로로 표현되는 디렉터리에서, 주어진 상대 *pattern*을 glob 하여, 일치하는 모든 파일을 (종류와 관계없이) 산출합니다:

  ```python
  >>> sorted(Path('.').glob('*.py'))
  [PosixPath('pathlib.py'), PosixPath('setup.py'), PosixPath('test_pathlib.py')]
  >>> sorted(Path('.').glob('*/*.py'))
  [PosixPath('docs/conf.py')]
  >>> sorted(Path('.').glob('**/*.py'))
  [PosixPath('build/lib/pathlib.py'),
   PosixPath('docs/conf.py'),
   PosixPath('pathlib.py'),
   PosixPath('setup.py'),
   PosixPath('test_pathlib.py')]
  ```

  참고

  경로는 특정한 순서 없이 반환됩니다. 특정 순서가 필요하면, 결과를 정렬하세요.

  더 보기

  [패턴 언어](#pathlib-pattern-language) 설명서.

  기본적으로, 또는 *case_sensitive* 키워드 전용 인자가 `None`으로 설정되면, 이 메서드는 플랫폼별 대소문자 규칙을 사용하여 경로를 일치시킵니다: 일반적으로, POSIX에서는 대소문자를 구분하고, 윈도우에서는 대소문자를 구분하지 않습니다. 이 동작을 재정의하려면 *case_sensitive*를 `True`나 `False`로 설정하세요.

  기본적으로, 또는 *recurse_symlinks* 키워드 전용 인자가 `False`로 설정되면, 이 메서드는 “`**`” 와일드카드를 확장할 때를 제외하고 심볼릭 링크를 따릅니다. 항상 심볼릭 링크를 따르려면 *recurse_symlinks*를 `True`로 설정하세요.

  참고

  파일 시스템 스캔에서 발생하는 모든 [`OSError`](../builtins/exceptions.md#OSError "OSError") 예외는 억제됩니다. 여기에는 읽기 권한 없이 디렉터리에 액세스할 때의 [`PermissionError`](../builtins/exceptions.md#PermissionError "PermissionError")가 포함됩니다.

  인자 `self`, `pattern`으로 [감사 이벤트](sys.md#auditing) `pathlib.Path.glob`을 발생시킵니다.

  버전 3.12에서 변경: *case_sensitive* 매개 변수가 추가되었습니다.

  버전 3.13에서 변경: *recurse_symlinks* 매개 변수가 추가되었습니다.

  버전 3.13에서 변경: *pattern* 매개 변수는 [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

  버전 3.13에서 변경: 파일 시스템 스캔에서 발생하는 모든 [`OSError`](../builtins/exceptions.md#OSError "OSError") 예외는 억제됩니다. 이전 버전에서는, 이러한 예외가 많은 경우에 억제되었지만, 전부는 아니었습니다.

**Path.rglob(*pattern*, *, *case_sensitive=None*, *recurse_symlinks=False*)**
  주어진 상대 *pattern*을 재귀적으로 글로브 합니다. 이것은 *pattern* 앞에 “`**/`”를 추가하여 [`Path.glob()`](#pathlib.Path.glob "pathlib.Path.glob")을 호출하는 것과 같습니다.

  참고

  경로는 특정한 순서 없이 반환됩니다. 특정 순서가 필요하면, 결과를 정렬하세요.

  참고

  파일 시스템 스캔에서 발생하는 모든 [`OSError`](../builtins/exceptions.md#OSError "OSError") 예외는 억제됩니다. 여기에는 읽기 권한 없이 디렉터리에 액세스할 때의 [`PermissionError`](../builtins/exceptions.md#PermissionError "PermissionError")가 포함됩니다.

  더 보기

  [패턴 언어](#pathlib-pattern-language)와 [`Path.glob()`](#pathlib.Path.glob "pathlib.Path.glob") 설명서.

  인자 `self`, `pattern`으로 [감사 이벤트](sys.md#auditing) `pathlib.Path.rglob`을 발생시킵니다.

  버전 3.12에서 변경: *case_sensitive* 매개 변수가 추가되었습니다.

  버전 3.13에서 변경: *recurse_symlinks* 매개 변수가 추가되었습니다.

  버전 3.13에서 변경: *pattern* 매개 변수는 [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**Path.walk(*top_down=True*, *on_error=None*, *follow_symlinks=False*)**
  디렉터리 트리를 하향식이나 상향식으로 탐색하여 트리에 있는 파일 이름을 생성합니다.

  *self*를 루트로 하는 디렉터리 트리의 각 디렉터리(*self*를 포함하지만 ‘.’와 ‘..’는 제외)에 대해, 이 메서드는 `(dirpath, dirnames, filenames)`의 3-튜플을 산출합니다.

  *dirpath*는 현재 탐색 중인 디렉터리에 대한 [`Path`](#pathlib.Path "pathlib.Path")이고, *dirnames*는 *dirpath*에 있는 하위 디렉터리 이름(`'.'`과 `'..'`는 제외)의 문자열 리스트이며, *filenames*는 *dirpath*에 있는 디렉터리가 아닌 파일 이름의 문자열 리스트입니다. *dirpath*에 있는 파일이나 디렉터리의 (*self*로 시작하는) 전체 경로를 얻으려면, `dirpath / name`을 수행하세요. 리스트의 정렬 여부는 파일 시스템에 따라 다릅니다.

  선택적 인자 *top_down*이 참(기본값)이면, 디렉터리에 대한 3-튜플은 하위 디렉터리에 대한 3-튜플보다 먼저 생성됩니다 (디렉터리를 하향식으로 탐색합니다). *top_down*이 거짓이면, 디렉터리에 대한 3-튜플은 모든 하위 디렉터리에 대한 3-튜플 다음에 생성됩니다 (디렉터리를 상향식으로 탐색합니다). *top_down* 값과 관계없이, 하위 디렉터리의 리스트는 디렉터리와 그 하위 디렉터리에 대한 3-튜플을 탐색하기 전에 가져옵니다.

  *top_down*이 참이면, 호출자는 *dirnames* 리스트를 제자리에서 수정할 수 있으며 (예를 들어, [`del`](../reference/simple_stmts.md#del)이나 슬라이스 대입을 사용하여), [`Path.walk()`](#pathlib.Path.walk "pathlib.Path.walk")는 이름이 *dirnames*에 남아 있는 하위 디렉터리로만 재귀합니다. 이는 검색을 가지치기하거나, 특정 방문 순서를 부과하거나, 심지어 호출자가 `Path.walk()`를 다시 재개하기 전에 만들거나 이름을 바꾼 디렉터리에 대해 `Path.walk()`에 알리는 데 사용할 수 있습니다. *top_down*이 거짓일 때 *dirnames*를 수정하는 것은 `Path.walk()`의 동작에 영향을 주지 않는데, *dirnames*가 호출자에게 산출될 때는 이미 *dirnames*의 디렉터리가 생성되었기 때문입니다.

  기본적으로, [`os.scandir()`](os.md#os.scandir "os.scandir")의 에러는 무시됩니다. 선택적 인자 *on_error*가 지정되면, 콜러블이어야 합니다; [`OSError`](../builtins/exceptions.md#OSError "OSError") 인스턴스인 하나의 인자로 호출됩니다. 콜러블은 에러를 처리하여 탐색을 계속하거나, 다시 발생시켜 탐색을 중지할 수 있습니다. 파일명은 예외 객체의 `filename` 어트리뷰트로 제공됨에 유의하세요.

  기본적으로, [`Path.walk()`](#pathlib.Path.walk "pathlib.Path.walk")는 심볼릭 링크를 따르지 않고, 대신 *filenames* 리스트에 추가합니다. *follow_symlinks*를 참으로 설정하면 심볼릭 링크를 결정하고 대상에 적절하게 *dirnames*와 *filenames*에 배치하며, 결과적으로 (지원되는 경우) 심볼릭 링크가 가리키는 디렉터리를 방문합니다.

  참고

  링크가 자신의 부모 디렉터리를 가리키면, *follow_symlinks*를 참으로 설정하는 것은 무한 재귀로 이어질 수 있음에 유의하세요. [`Path.walk()`](#pathlib.Path.walk "pathlib.Path.walk")는 이미 방문한 디렉터리를 추적하지 않습니다.

  참고

  [`Path.walk()`](#pathlib.Path.walk "pathlib.Path.walk")는 탐색하는 디렉터리가 실행 중에 수정되지 않는다고 가정합니다. 예를 들어, *dirnames*의 디렉터리가 심볼릭 링크로 대체되었고 *follow_symlinks*가 거짓이더라도, `Path.walk()`는 여전히 그 안으로 내려가려고 시도합니다. 이러한 동작을 방지하려면, *dirnames*에서 디렉터리를 적절하게 제거하세요.

  참고

  [`os.walk()`](os.md#os.walk "os.walk")와 달리, [`Path.walk()`](#pathlib.Path.walk "pathlib.Path.walk")는 *follow_symlinks*가 거짓이면 디렉터리에 대한 심볼릭 링크를 *filenames*에 나열합니다.

  이 예제는 `__pycache__` 디렉터리를 무시하면서, 각 디렉터리의 모든 파일이 사용하는 바이트 수를 표시합니다:

  ```python
  from pathlib import Path
  for root, dirs, files in Path("cpython/Lib/concurrent").walk(on_error=print):
    print(
        root,
        "consumes",
        sum((root / file).stat().st_size for file in files),
        "bytes in",
        len(files),
        "non-directory files"
    )
    if '__pycache__' in dirs:
          dirs.remove('__pycache__')
  ```

  다음 예제는 [`shutil.rmtree()`](shutil.md#shutil.rmtree "shutil.rmtree")의 간단한 구현입니다. [`rmdir()`](#pathlib.Path.rmdir "pathlib.Path.rmdir")는 디렉터리가 비기 전에 삭제하는 것을 허용하지 않으므로 트리를 상향식으로 탐색하는 것이 필수적입니다:

  ```python
  # Delete everything reachable from the directory "top".
  # CAUTION:  This is dangerous! For example, if top == Path('/'),
  # it could delete all of your files.
  for root, dirs, files in top.walk(top_down=False):
      for name in files:
          (root / name).unlink()
      for name in dirs:
          (root / name).rmdir()
  ```

  버전 3.12에 추가.

### 파일과 디렉터리 만들기

**Path.touch(*mode=0o666*, *exist_ok=True*)**
  이 주어진 경로에 파일을 만듭니다. *mode*가 제공되면, 프로세스의 `umask` 값과 결합하여 파일 모드와 액세스 플래그를 결정합니다. 파일이 이미 존재할 때, *exist_ok*가 참이면 함수가 성공하고 (수정 시간이 현재 시간으로 갱신됩니다), 그렇지 않으면 [`FileExistsError`](../builtins/exceptions.md#FileExistsError "FileExistsError")가 발생합니다.

  더 보기

  [`open()`](#pathlib.Path.open "pathlib.Path.open"), [`write_text()`](#pathlib.Path.write_text "pathlib.Path.write_text"), [`write_bytes()`](#pathlib.Path.write_bytes "pathlib.Path.write_bytes") 메서드는 종종 파일을 만드는 데 사용됩니다.

**Path.mkdir(*mode=0o777*, *parents=False*, *exist_ok=False*, *, *parent_mode=None*)**
  이 주어진 경로에 새 디렉터리를 만듭니다. *mode*가 제공되면, 프로세스의 `umask` 값과 결합하여 파일 모드와 액세스 플래그를 결정합니다. 경로가 이미 존재하면, [`FileExistsError`](../builtins/exceptions.md#FileExistsError "FileExistsError")가 발생합니다.

  *parents*가 참이면, 이 경로의 누락 된 부모를 필요하면 만듭니다; 이것들은 *mode*를 고려하지 않고 기본 권한으로 만들어집니다 (POSIX `mkdir -p` 명령을 모방합니다).

  *parent_mode*가 `None`이 아니면, *parents*가 참일 때 새로 만들어지는 중간 수준 디렉터리의 모드로 사용됩니다. *mode*와 마찬가지로, 프로세스의 `umask` 값과 결합합니다. 그렇지 않으면, 중간 디렉터리는 기본 권한으로 만들어집니다 (역시 umask의 적용을 받습니다).

  *parents*가 거짓(기본값)이면, 누락된 부모가 [`FileNotFoundError`](../builtins/exceptions.md#FileNotFoundError "FileNotFoundError")를 발생시킵니다.

  *exist_ok*가 거짓(기본값)이면, 대상 디렉터리가 이미 존재하면 [`FileExistsError`](../builtins/exceptions.md#FileExistsError "FileExistsError")가 발생합니다.

  *exist_ok*가 참이면, 주어진 경로가 파일 시스템에 이미 존재하고 디렉터리가 아닌 경우가 아니면 [`FileExistsError`](../builtins/exceptions.md#FileExistsError "FileExistsError")가 발생하지 않습니다 (POSIX `mkdir -p` 명령과 같은 동작).

  버전 3.5에서 변경: *exist_ok* 매개 변수가 추가되었습니다.

  버전 3.15에 추가: *parent_mode* 매개 변수.

**Path.symlink_to(*target*, *target_is_directory=False*)**
  이 경로를 *target*을 가리키는 심볼릭 링크로 만듭니다.

  윈도우에서, 심볼릭 링크는 파일이나 디렉터리를 나타내며, 동적으로 대상에 맞춰 변형되지 않습니다. 대상이 있으면, 일치하는 심볼릭 링크 유형이 만들어집니다. 그렇지 않으면, *target_is_directory*가 참이면 디렉터리로, 그렇지 않으면 파일 심볼릭 링크(기본값)로 심볼릭 링크가 만들어집니다. 비 윈도우 플랫폼에서는, *target_is_directory*가 무시됩니다.

  ```python
  >>> p = Path('mylink')
  >>> p.symlink_to('setup.py')
  >>> p.resolve()
  PosixPath('/home/antoine/pathlib/setup.py')
  >>> p.stat().st_size
  956
  >>> p.lstat().st_size
  8
  ```

  참고

  인자의 순서(링크, 대상)는 [`os.symlink()`](os.md#os.symlink "os.symlink")와 반대입니다.

  버전 3.13에서 변경: [`os.symlink()`](os.md#os.symlink "os.symlink")를 사용할 수 없으면 [`UnsupportedOperation`](#pathlib.UnsupportedOperation "pathlib.UnsupportedOperation")을 발생시킵니다. 이전 버전에서는, [`NotImplementedError`](../builtins/exceptions.md#NotImplementedError "NotImplementedError")가 발생했습니다.

**Path.hardlink_to(*target*)**
  이 경로를 *target*과 같은 파일에 대한 하드 링크로 만듭니다.

  참고

  인자의 순서(link, target)는 [`os.link()`](os.md#os.link "os.link")의 역순입니다.

  버전 3.10에 추가.

  버전 3.13에서 변경: [`os.link()`](os.md#os.link "os.link")를 사용할 수 없으면 [`UnsupportedOperation`](#pathlib.UnsupportedOperation "pathlib.UnsupportedOperation")을 발생시킵니다. 이전 버전에서는, [`NotImplementedError`](../builtins/exceptions.md#NotImplementedError "NotImplementedError")가 발생했습니다.

### 복사, 이동 및 삭제

**Path.copy(*target*, *, *follow_symlinks=True*, *preserve_metadata=False*)**
  이 파일이나 디렉터리 트리를 주어진 *target*으로 복사하고, *target*을 가리키는 새 `Path` 인스턴스를 반환합니다.

  원본이 파일이면, 대상이 기존 파일일 때 대체됩니다. 원본이 심볼릭 링크이고 *follow_symlinks*가 참(기본값)이면, 심볼릭 링크의 대상이 복사됩니다. 그렇지 않으면, 심볼릭 링크가 대상 위치에 다시 만들어집니다.

  *preserve_metadata*가 거짓(기본값)이면, 디렉터리 구조와 파일 데이터만 복사가 보장됩니다. 지원되는 경우 파일과 디렉터리의 권한, 플래그, 마지막 액세스 및 수정 시간, 확장 어트리뷰트가 복사되도록 하려면 *preserve_metadata*를 참으로 설정하세요. 이 인자는 윈도우에서 파일을 복사할 때 효과가 없습니다 (윈도우에서는 메타 데이터가 항상 보존됩니다).

  참고

  운영 체제와 파일 시스템에서 지원하는 경우, 이 메서드는 경량 복사를 수행하는데, 데이터 블록은 수정될 때만 복사됩니다. 이를 기록 중 복사(copy-on-write)라고 합니다.

  버전 3.14에 추가.

**Path.copy_into(*target_dir*, *, *follow_symlinks=True*, *preserve_metadata=False*)**
  이 파일이나 디렉터리 트리를 주어진 *target_dir*(기존 디렉터리여야 합니다) 안으로 복사합니다. 다른 인자는 [`Path.copy()`](#pathlib.Path.copy "pathlib.Path.copy")와 똑같이 처리됩니다. 복사본을 가리키는 새 `Path` 인스턴스를 반환합니다.

  버전 3.14에 추가.

**Path.rename(*target*)**
  이 파일이나 디렉터리의 이름을 주어진 *target*으로 바꾸고, *target*을 가리키는 새 `Path` 인스턴스를 반환합니다. 유닉스에서, *target*이 존재하고 파일이면, 사용자에게 권한이 있으면 조용히 대체됩니다. 윈도우에서, *target*이 존재하면, [`FileExistsError`](../builtins/exceptions.md#FileExistsError "FileExistsError")가 발생합니다. *target*은 문자열이나 다른 경로 객체일 수 있습니다:

  ```python
  >>> p = Path('foo')
  >>> p.open('w').write('some text')
  9
  >>> target = Path('bar')
  >>> p.rename(target)
  PosixPath('bar')
  >>> target.open().read()
  'some text'
  ```

  대상 경로는 절대나 상대일 수 있습니다. 상대 경로는 `Path` 객체의 디렉터리가 *아니라* 현재 작업 디렉터리를 기준으로 해석됩니다.

  [`os.rename()`](os.md#os.rename "os.rename")으로 구현되며 같은 보장을 제공합니다.

  버전 3.8에서 변경: 반환 값을 추가했습니다, 새 `Path` 인스턴스를 반환합니다.

**Path.replace(*target*)**
  이 파일이나 디렉터리의 이름을 주어진 *target*으로 바꾸고, *target*을 가리키는 새 `Path` 인스턴스를 반환합니다. *target*이 기존 파일이나 빈 디렉터리를 가리키면, 무조건 대체됩니다.

  대상 경로는 절대나 상대일 수 있습니다. 상대 경로는 `Path` 객체의 디렉터리가 *아니라* 현재 작업 디렉터리를 기준으로 해석됩니다.

  버전 3.8에서 변경: 반환 값을 추가했습니다, 새 `Path` 인스턴스를 반환합니다.

**Path.move(*target*)**
  이 파일이나 디렉터리 트리를 주어진 *target*으로 이동하고, *target*을 가리키는 새 `Path` 인스턴스를 반환합니다.

  *target*이 존재하지 않으면 만들어집니다. 이 경로와 *target*이 모두 기존 파일이면, 대상을 덮어씁니다. 두 경로가 같은 파일이나 디렉터리를 가리키거나, *target*이 비어 있지 않은 디렉터리이면, [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다.

  두 경로가 같은 파일 시스템에 있으면, 이동은 [`os.replace()`](os.md#os.replace "os.replace")로 수행됩니다. 그렇지 않으면, 이 경로는 (메타 데이터와 심볼릭 링크를 보존하면서) 복사된 다음 삭제됩니다.

  버전 3.14에 추가.

**Path.move_into(*target_dir*)**
  이 파일이나 디렉터리 트리를 주어진 *target_dir*(기존 디렉터리여야 합니다) 안으로 이동합니다. 이동된 경로를 가리키는 새 `Path` 인스턴스를 반환합니다.

  버전 3.14에 추가.

**Path.unlink(*missing_ok=False*)**
  이 파일이나 심볼릭 링크를 제거합니다. 경로가 디렉터리를 가리키면, [`Path.rmdir()`](#pathlib.Path.rmdir "pathlib.Path.rmdir")을 대신 사용하십시오.

  *missing_ok*가 거짓(기본값)이면, 경로가 없을 때 [`FileNotFoundError`](../builtins/exceptions.md#FileNotFoundError "FileNotFoundError")가 발생합니다.

  *missing_ok*가 참이면, [`FileNotFoundError`](../builtins/exceptions.md#FileNotFoundError "FileNotFoundError") 예외는 무시됩니다 (POSIX `rm -f` 명령과 같은 동작).

  버전 3.8에서 변경: *missing_ok* 매개 변수가 추가되었습니다.

**Path.rmdir()**
  이 디렉터리를 제거합니다. 디렉터리는 비어 있어야 합니다.

### 권한과 소유권

**Path.owner(*, *follow_symlinks=True*)**
  파일을 소유한 사용자의 이름을 반환합니다. 파일의 사용자 식별자(UID)가 시스템 데이터베이스에 없으면 [`KeyError`](../builtins/exceptions.md#KeyError "KeyError")가 발생합니다.

  이 메서드는 일반적으로 심볼릭 링크를 따릅니다; 심볼릭 링크의 소유자를 얻으려면, `follow_symlinks=False` 인자를 추가하세요.

  버전 3.13에서 변경: [`pwd`](pwd.md#module-pwd "pwd: The password database (getpwnam() and friends).") 모듈을 사용할 수 없으면 [`UnsupportedOperation`](#pathlib.UnsupportedOperation "pathlib.UnsupportedOperation")을 발생시킵니다. 이전 버전에서는, [`NotImplementedError`](../builtins/exceptions.md#NotImplementedError "NotImplementedError")가 발생했습니다.

  버전 3.13에서 변경: *follow_symlinks* 매개 변수가 추가되었습니다.

**Path.group(*, *follow_symlinks=True*)**
  파일을 소유한 그룹의 이름을 반환합니다. 파일의 그룹 식별자(GID)가 시스템 데이터베이스에 없으면 [`KeyError`](../builtins/exceptions.md#KeyError "KeyError")가 발생합니다.

  이 메서드는 일반적으로 심볼릭 링크를 따릅니다; 심볼릭 링크의 그룹을 얻으려면, `follow_symlinks=False` 인자를 추가하세요.

  버전 3.13에서 변경: [`grp`](grp.md#module-grp "grp: The group database (getgrnam() and friends).") 모듈을 사용할 수 없으면 [`UnsupportedOperation`](#pathlib.UnsupportedOperation "pathlib.UnsupportedOperation")을 발생시킵니다. 이전 버전에서는, [`NotImplementedError`](../builtins/exceptions.md#NotImplementedError "NotImplementedError")가 발생했습니다.

  버전 3.13에서 변경: *follow_symlinks* 매개 변수가 추가되었습니다.

**Path.chmod(*mode*, *, *follow_symlinks=True*)**
  [`os.chmod()`](os.md#os.chmod "os.chmod")처럼 파일 모드와 권한을 변경합니다.

  이 메서드는 일반적으로 심볼릭 링크를 따릅니다. 일부 유닉스 플레이버는 심볼릭 링크 자체에 대한 권한 변경을 지원합니다; 이러한 플랫폼에서는 `follow_symlinks=False` 인자를 추가하거나, [`lchmod()`](#pathlib.Path.lchmod "pathlib.Path.lchmod")를 사용할 수 있습니다.

  ```python
  >>> p = Path('setup.py')
  >>> p.stat().st_mode
  33277
  >>> p.chmod(0o444)
  >>> p.stat().st_mode
  33060
  ```

  버전 3.10에서 변경: *follow_symlinks* 매개 변수가 추가되었습니다.

**Path.lchmod(*mode*)**
  [`Path.chmod()`](#pathlib.Path.chmod "pathlib.Path.chmod")와 비슷하지만, 경로가 심볼릭 링크를 가리키면, 대상이 아닌 심볼릭 링크의 모드가 변경됩니다.

## 패턴 언어

[`full_match()`](#pathlib.PurePath.full_match "pathlib.PurePath.full_match"), [`glob()`](#pathlib.Path.glob "pathlib.Path.glob"), [`rglob()`](#pathlib.Path.rglob "pathlib.Path.rglob")의 패턴에서 다음 와일드카드가 지원됩니다:

**`` (전체 세그먼트)**
  0개를 포함하여 임의의 수의 파일이나 디렉터리 세그먼트와 일치합니다. [`full_match()`](#pathlib.PurePath.full_match "pathlib.PurePath.full_match")에서 “`a/**`”는 “`a`”와 일치하지 않지만, [`glob()`](#pathlib.Path.glob "pathlib.Path.glob")은 그 패턴에 대해 “`a`”를 산출함에 유의하세요.

**`*` (전체 세그먼트)**
  하나의 파일이나 디렉터리 세그먼트와 일치합니다.

**`*` (세그먼트의 일부)**
  0개를 포함하여 임의의 수의 구분자가 아닌 문자와 일치합니다.

**`?`**
  구분자가 아닌 하나의 문자와 일치합니다.

**`[seq]`**
  *seq*에 있는 하나의 문자와 일치합니다. 여기서 *seq*는 문자의 시퀀스입니다. 범위 표현식이 지원됩니다; 예를 들어, `[a-z]`는 모든 소문자 ASCII 문자와 일치합니다. 여러 범위를 결합할 수 있습니다: `[a-zA-Z0-9_]`는 모든 ASCII 문자, 숫자 또는 밑줄과 일치합니다.

**`[!seq]`**
  *seq*에 없는 하나의 문자와 일치합니다. 여기서 *seq*는 위와 같은 규칙을 따릅니다.

리터럴 일치를 위해서는, 메타 문자를 대괄호로 묶으세요. 예를 들어, `"[?]"`는 문자 `"?"`와 일치합니다.

“`**`” 와일드카드는 재귀적 글로빙을 활성화합니다. 몇 가지 예:

| 패턴 | 의미 |
| --- | --- |
| “`**/*`” | 하나 이상의 세그먼트가 있는 모든 경로. |
| “`**/*.py`” | 마지막 세그먼트가 “`.py`”로 끝나는 모든 경로. |
| “`assets/**`” | “`assets/`”로 시작하는 모든 경로. |
| “`assets/**/*`” | “`assets/`” 자체를 제외하고, “`assets/`”로 시작하는 모든 경로. |

참고

“`**`” 와일드카드를 사용한 글로빙은 트리의 모든 디렉터리를 방문합니다. 큰 디렉터리 트리는 검색하는 데 시간이 오래 걸릴 수 있습니다.

버전 3.13에서 변경: “`**`”로 끝나는 패턴을 사용한 글로빙은 파일과 디렉터리를 모두 반환합니다. 이전 버전에서는, 디렉터리만 반환되었습니다.

[`Path.glob()`](#pathlib.Path.glob "pathlib.Path.glob")과 [`rglob()`](#pathlib.Path.rglob "pathlib.Path.rglob")에서, 패턴에 후행 슬래시를 추가하여 디렉터리만 일치시킬 수 있습니다.

버전 3.11에서 변경: 경로명 구성 요소 구분자([`sep`](os.md#os.sep "os.sep")이나 [`altsep`](os.md#os.altsep "os.altsep"))로 끝나는 패턴을 사용한 글로빙은 디렉터리만 반환합니다.

## [`glob`](glob.md#module-glob "glob: Unix shell style pathname pattern expansion.") 모듈과의 비교

[`Path.glob()`](#pathlib.Path.glob "pathlib.Path.glob")과 [`Path.rglob()`](#pathlib.Path.rglob "pathlib.Path.rglob")이 받아들이는 패턴과 생성하는 결과는 [`glob`](glob.md#module-glob "glob: Unix shell style pathname pattern expansion.") 모듈과 약간 다릅니다:

1. 점으로 시작하는 파일은 pathlib에서 특별하지 않습니다. 이것은 [`glob.glob()`](glob.md#glob.glob "glob.glob")에 `include_hidden=True`를 전달하는 것과 같습니다.
2. “`**`” 패턴 구성 요소는 pathlib에서 항상 재귀적입니다. 이것은 [`glob.glob()`](glob.md#glob.glob "glob.glob")에 `recursive=True`를 전달하는 것과 같습니다.
3. “`**`” 패턴 구성 요소는 pathlib에서 기본적으로 심볼릭 링크를 따르지 않습니다. 이 동작은 [`glob.glob()`](glob.md#glob.glob "glob.glob")에 해당하는 것이 없지만, 호환되는 동작을 위해 [`Path.glob()`](#pathlib.Path.glob "pathlib.Path.glob")에 `recurse_symlinks=True`를 전달할 수 있습니다.
4. 모든 [`PurePath`](#pathlib.PurePath "pathlib.PurePath")와 [`Path`](#pathlib.Path "pathlib.Path") 객체와 마찬가지로, [`Path.glob()`](#pathlib.Path.glob "pathlib.Path.glob")과 [`Path.rglob()`](#pathlib.Path.rglob "pathlib.Path.rglob")이 반환하는 값에는 후행 슬래시가 포함되지 않습니다.
5. pathlib의 `path.glob()`과 `path.rglob()`이 반환하는 값에는, `glob.glob(root_dir=path)`의 결과와 달리, *path*가 접두사로 포함됩니다.
6. pathlib의 `path.glob()`과 `path.rglob()`이 반환하는 값에는, 예를 들어 “`**`”를 글로빙할 때 *path* 자체가 포함될 수 있는 반면, `glob.glob(root_dir=path)`의 결과에는 *path*에 해당하는 빈 문자열이 절대 포함되지 않습니다.

## [`os`](os.md#module-os "os: Miscellaneous operating system interfaces.")와 [`os.path`](os.path.md#module-os.path "os.path: Operations on pathnames.") 모듈과의 비교

pathlib은 [`PurePath`](#pathlib.PurePath "pathlib.PurePath")와 [`Path`](#pathlib.Path "pathlib.Path") 객체를 사용하여 경로 연산을 구현하므로, *객체 지향적*이라고 합니다. 반면에, [`os`](os.md#module-os "os: Miscellaneous operating system interfaces.")와 [`os.path`](os.path.md#module-os.path "os.path: Operations on pathnames.") 모듈은 저수준 `str`과 `bytes` 객체로 작동하는 함수를 제공하는데, 이는 좀 더 *절차적인* 접근 방식입니다. 일부 사용자는 객체 지향 스타일이 더 읽기 쉽다고 생각합니다.

[`os`](os.md#module-os "os: Miscellaneous operating system interfaces.")와 [`os.path`](os.path.md#module-os.path "os.path: Operations on pathnames.")의 많은 함수는 `bytes` 경로와 [디렉터리 기술자에 상대적인 경로](os.md#dir-fd)를 지원합니다. 이러한 기능은 pathlib에서 사용할 수 없습니다.

파이썬의 `str`과 `bytes` 형, 그리고 [`os`](os.md#module-os "os: Miscellaneous operating system interfaces.")와 [`os.path`](os.path.md#module-os.path "os.path: Operations on pathnames.") 모듈의 일부는 C로 작성되어 매우 빠릅니다. pathlib은 순수 파이썬으로 작성되어 종종 더 느리지만, 문제가 될 만큼 느린 경우는 드뭅니다.

pathlib의 경로 정규화는 [`os.path`](os.path.md#module-os.path "os.path: Operations on pathnames.")보다 약간 더 주관이 뚜렷하고 일관됩니다. 예를 들어, [`os.path.abspath()`](os.path.md#os.path.abspath "os.path.abspath")는 경로에서 “`..`” 세그먼트를 제거하여 심볼릭 링크가 관련되면 의미가 바뀔 수 있지만, [`Path.absolute()`](#pathlib.Path.absolute "pathlib.Path.absolute")는 더 큰 안전을 위해 이러한 세그먼트를 보존합니다.

pathlib의 경로 정규화로 인해 일부 응용 프로그램에는 적합하지 않을 수 있습니다:

1. pathlib은 `Path("my_folder/")`를 `Path("my_folder")`로 정규화하는데, 이는 다양한 운영 체제 API와 명령 줄 유틸리티에 제공될 때 경로의 의미를 바꿉니다. 구체적으로, 후행 구분자가 없으면 경로가 디렉터리만이 아니라 파일이나 디렉터리로 결정될 수 있습니다.
2. pathlib은 `Path("./my_program")`을 `Path("my_program")`으로 정규화하는데, 이는 셸에서나 자식 프로세스를 스폰 할 때와 같이 실행 파일 검색 경로로 사용될 때 경로의 의미를 바꿉니다. 구체적으로, 경로에 구분자가 없으면 현재 디렉터리가 아니라 `PATH`에서 찾도록 강제될 수 있습니다.

이러한 차이의 결과로, pathlib은 [`os.path`](os.path.md#module-os.path "os.path: Operations on pathnames.")를 그대로 대체할 수 있는 것이 아닙니다.

### 해당 도구

아래는 다양한 [`os`](os.md#module-os "os: Miscellaneous operating system interfaces.") 함수를 해당 [`PurePath`](#pathlib.PurePath "pathlib.PurePath")/[`Path`](#pathlib.Path "pathlib.Path") 대응 물에 매핑하는 표입니다.

| [`os`](os.md#module-os "os: Miscellaneous operating system interfaces.")와 [`os.path`](os.path.md#module-os.path "os.path: Operations on pathnames.") | `pathlib` |
| --- | --- |
| [`os.path.dirname()`](os.path.md#os.path.dirname "os.path.dirname") | [`PurePath.parent`](#pathlib.PurePath.parent "pathlib.PurePath.parent") |
| [`os.path.basename()`](os.path.md#os.path.basename "os.path.basename") | [`PurePath.name`](#pathlib.PurePath.name "pathlib.PurePath.name") |
| [`os.path.splitext()`](os.path.md#os.path.splitext "os.path.splitext") | [`PurePath.stem`](#pathlib.PurePath.stem "pathlib.PurePath.stem"), [`PurePath.suffix`](#pathlib.PurePath.suffix "pathlib.PurePath.suffix") |
| [`os.path.join()`](os.path.md#os.path.join "os.path.join") | [`PurePath.joinpath()`](#pathlib.PurePath.joinpath "pathlib.PurePath.joinpath") |
| [`os.path.isabs()`](os.path.md#os.path.isabs "os.path.isabs") | [`PurePath.is_absolute()`](#pathlib.PurePath.is_absolute "pathlib.PurePath.is_absolute") |
| [`os.path.relpath()`](os.path.md#os.path.relpath "os.path.relpath") | [`PurePath.relative_to()`](#pathlib.PurePath.relative_to "pathlib.PurePath.relative_to") [[1]](#id7) |
| [`os.path.expanduser()`](os.path.md#os.path.expanduser "os.path.expanduser") | [`Path.expanduser()`](#pathlib.Path.expanduser "pathlib.Path.expanduser") [[2]](#id8) |
| [`os.path.realpath()`](os.path.md#os.path.realpath "os.path.realpath") | [`Path.resolve()`](#pathlib.Path.resolve "pathlib.Path.resolve") |
| [`os.path.abspath()`](os.path.md#os.path.abspath "os.path.abspath") | [`Path.absolute()`](#pathlib.Path.absolute "pathlib.Path.absolute") [[3]](#id9) |
| [`os.path.exists()`](os.path.md#os.path.exists "os.path.exists") | [`Path.exists()`](#pathlib.Path.exists "pathlib.Path.exists") |
| [`os.path.isfile()`](os.path.md#os.path.isfile "os.path.isfile") | [`Path.is_file()`](#pathlib.Path.is_file "pathlib.Path.is_file") |
| [`os.path.isdir()`](os.path.md#os.path.isdir "os.path.isdir") | [`Path.is_dir()`](#pathlib.Path.is_dir "pathlib.Path.is_dir") |
| [`os.path.islink()`](os.path.md#os.path.islink "os.path.islink") | [`Path.is_symlink()`](#pathlib.Path.is_symlink "pathlib.Path.is_symlink") |
| [`os.path.isjunction()`](os.path.md#os.path.isjunction "os.path.isjunction") | [`Path.is_junction()`](#pathlib.Path.is_junction "pathlib.Path.is_junction") |
| [`os.path.ismount()`](os.path.md#os.path.ismount "os.path.ismount") | [`Path.is_mount()`](#pathlib.Path.is_mount "pathlib.Path.is_mount") |
| [`os.path.samefile()`](os.path.md#os.path.samefile "os.path.samefile") | [`Path.samefile()`](#pathlib.Path.samefile "pathlib.Path.samefile") |
| [`os.getcwd()`](os.md#os.getcwd "os.getcwd") | [`Path.cwd()`](#pathlib.Path.cwd "pathlib.Path.cwd") |
| [`os.stat()`](os.md#os.stat "os.stat") | [`Path.stat()`](#pathlib.Path.stat "pathlib.Path.stat") |
| [`os.lstat()`](os.md#os.lstat "os.lstat") | [`Path.lstat()`](#pathlib.Path.lstat "pathlib.Path.lstat") |
| [`os.listdir()`](os.md#os.listdir "os.listdir") | [`Path.iterdir()`](#pathlib.Path.iterdir "pathlib.Path.iterdir") |
| [`os.walk()`](os.md#os.walk "os.walk") | [`Path.walk()`](#pathlib.Path.walk "pathlib.Path.walk") [[4]](#id10) |
| [`os.mkdir()`](os.md#os.mkdir "os.mkdir"), [`os.makedirs()`](os.md#os.makedirs "os.makedirs") | [`Path.mkdir()`](#pathlib.Path.mkdir "pathlib.Path.mkdir") |
| [`os.link()`](os.md#os.link "os.link") | [`Path.hardlink_to()`](#pathlib.Path.hardlink_to "pathlib.Path.hardlink_to") |
| [`os.symlink()`](os.md#os.symlink "os.symlink") | [`Path.symlink_to()`](#pathlib.Path.symlink_to "pathlib.Path.symlink_to") |
| [`os.readlink()`](os.md#os.readlink "os.readlink") | [`Path.readlink()`](#pathlib.Path.readlink "pathlib.Path.readlink") |
| [`os.rename()`](os.md#os.rename "os.rename") | [`Path.rename()`](#pathlib.Path.rename "pathlib.Path.rename") |
| [`os.replace()`](os.md#os.replace "os.replace") | [`Path.replace()`](#pathlib.Path.replace "pathlib.Path.replace") |
| [`os.remove()`](os.md#os.remove "os.remove"), [`os.unlink()`](os.md#os.unlink "os.unlink") | [`Path.unlink()`](#pathlib.Path.unlink "pathlib.Path.unlink") |
| [`os.rmdir()`](os.md#os.rmdir "os.rmdir") | [`Path.rmdir()`](#pathlib.Path.rmdir "pathlib.Path.rmdir") |
| [`os.chmod()`](os.md#os.chmod "os.chmod") | [`Path.chmod()`](#pathlib.Path.chmod "pathlib.Path.chmod") |
| [`os.lchmod()`](os.md#os.lchmod "os.lchmod") | [`Path.lchmod()`](#pathlib.Path.lchmod "pathlib.Path.lchmod") |

각주

[[1](#id3)]

[`os.path.relpath()`](os.path.md#os.path.relpath "os.path.relpath")는 [`abspath()`](os.path.md#os.path.abspath "os.path.abspath")를 호출하여 경로를 절대 경로로 만들고 “`..`” 부분을 제거하는 반면, [`PurePath.relative_to()`](#pathlib.PurePath.relative_to "pathlib.PurePath.relative_to")는 입력의 앵커가 다르면 (예를 들어 한 경로는 절대이고 다른 경로는 상대이면) [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시키는 어휘적 연산입니다.

[[2](#id4)]

홈 디렉터리를 결정할 수 없으면 [`os.path.expanduser()`](os.path.md#os.path.expanduser "os.path.expanduser")는 경로를 변경하지 않고 반환하는 반면, [`Path.expanduser()`](#pathlib.Path.expanduser "pathlib.Path.expanduser")는 [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")를 발생시킵니다.

[[3](#id5)]

[`os.path.abspath()`](os.path.md#os.path.abspath "os.path.abspath")는 심볼릭 링크를 결정하지 않고 “`..`” 구성 요소를 제거하여 경로의 의미가 바뀔 수 있는 반면, [`Path.absolute()`](#pathlib.Path.absolute "pathlib.Path.absolute")는 경로에 “`..`” 구성 요소를 그대로 둡니다.

[[4](#id6)]

[`os.walk()`](os.md#os.walk "os.walk")는 경로를 *dirnames*와 *filenames*로 분류할 때 항상 심볼릭 링크를 따르는 반면, [`Path.walk()`](#pathlib.Path.walk "pathlib.Path.walk")는 *follow_symlinks*가 거짓(기본값)이면 모든 심볼릭 링크를 *filenames*로 분류합니다.

## 프로토콜

`pathlib.types` 모듈은 정적 형 검사를 위한 형을 제공합니다.

버전 3.14에 추가.

**class pathlib.types.PathInfo**
  [`Path.info`](#pathlib.Path.info "pathlib.Path.info") 어트리뷰트를 설명하는 [`typing.Protocol`](typing.md#typing.Protocol "typing.Protocol"). 구현은 메서드에서 캐시된 결과를 반환할 수 있습니다.

  **exists(*, *follow_symlinks=True*)**
    경로가 기존 파일이나 디렉터리, 또는 다른 종류의 파일이면 `True`를 반환합니다; 경로가 존재하지 않으면 `False`를 반환합니다.

    *follow_symlinks*가 `False`이면, 대상이 존재하는지 확인하지 않고 심볼릭 링크에 대해 `True`를 반환합니다.

  **is_dir(*, *follow_symlinks=True*)**
    경로가 디렉터리이거나, 디렉터리를 가리키는 심볼릭 링크이면 `True`를 반환합니다; 경로가 다른 종류의 파일이거나 (그런 파일을 가리키거나), 존재하지 않으면 `False`를 반환합니다.

    *follow_symlinks*가 `False`이면, 경로가 (심볼릭 링크를 따르지 않고) 디렉터리일 때만 `True`를 반환합니다; 경로가 다른 종류의 파일이거나, 존재하지 않으면 `False`를 반환합니다.

  **is_file(*, *follow_symlinks=True*)**
    경로가 파일이거나, 파일을 가리키는 심볼릭 링크이면 `True`를 반환합니다; 경로가 디렉터리나 파일이 아닌 다른 것이거나 (그런 것을 가리키거나), 존재하지 않으면 `False`를 반환합니다.

    *follow_symlinks*가 `False`이면, 경로가 (심볼릭 링크를 따르지 않고) 파일일 때만 `True`를 반환합니다; 경로가 디렉터리나 파일이 아닌 다른 것이거나, 존재하지 않으면 `False`를 반환합니다.

  **is_symlink()**
    경로가 (깨졌더라도) 심볼릭 링크이면 `True`를 반환합니다; 경로가 디렉터리나 모든 종류의 파일이거나, 존재하지 않으면 `False`를 반환합니다.
