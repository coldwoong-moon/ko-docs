<!-- 원문: https://docs.astral.sh/uv/reference/cli/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# CLI 레퍼런스

## uv

매우 빠른 Python 패키지 관리자입니다.

<h3 class="cli-reference">사용법</h3>

```
uv [OPTIONS] <COMMAND>
```

<h3 class="cli-reference">명령</h3>

<dl class="cli-reference"><dt><a href="#uv-auth"><code>uv auth</code></a></dt><dd><p>인증을 관리합니다.</p></dd>
<dt><a href="#uv-run"><code>uv run</code></a></dt><dd><p>명령이나 스크립트를 실행합니다.</p></dd>
<dt><a href="#uv-init"><code>uv init</code></a></dt><dd><p>새 프로젝트를 만듭니다.</p></dd>
<dt><a href="#uv-add"><code>uv add</code></a></dt><dd><p>프로젝트에 의존성을 추가합니다.</p></dd>
<dt><a href="#uv-remove"><code>uv remove</code></a></dt><dd><p>프로젝트에서 의존성을 제거합니다.</p></dd>
<dt><a href="#uv-version"><code>uv version</code></a></dt><dd><p>프로젝트의 버전을 읽거나 업데이트합니다.</p></dd>
<dt><a href="#uv-sync"><code>uv sync</code></a></dt><dd><p>프로젝트의 환경을 업데이트합니다.</p></dd>
<dt><a href="#uv-lock"><code>uv lock</code></a></dt><dd><p>프로젝트의 잠금 파일을 업데이트합니다.</p></dd>
<dt><a href="#uv-export"><code>uv export</code></a></dt><dd><p>프로젝트의 잠금 파일을 다른 형식으로 내보냅니다.</p></dd>
<dt><a href="#uv-tree"><code>uv tree</code></a></dt><dd><p>프로젝트의 의존성 트리를 표시합니다.</p></dd>
<dt><a href="#uv-format"><code>uv format</code></a></dt><dd><p>프로젝트의 Python 코드를 포맷합니다.</p></dd>
<dt><a href="#uv-check"><code>uv check</code></a></dt><dd><p>프로젝트에서 검사를 실행합니다.</p></dd>
<dt><a href="#uv-audit"><code>uv audit</code></a></dt><dd><p>프로젝트의 의존성을 감사합니다.</p></dd>
<dt><a href="#uv-tool"><code>uv tool</code></a></dt><dd><p>Python 패키지가 제공하는 명령을 실행하고 설치합니다.</p></dd>
<dt><a href="#uv-python"><code>uv python</code></a></dt><dd><p>Python 버전과 설치본을 관리합니다.</p></dd>
<dt><a href="#uv-pip"><code>uv pip</code></a></dt><dd><p>pip 호환 인터페이스로 Python 패키지를 관리합니다.</p></dd>
<dt><a href="#uv-venv"><code>uv venv</code></a></dt><dd><p>가상 환경을 만듭니다.</p></dd>
<dt><a href="#uv-build"><code>uv build</code></a></dt><dd><p>Python 패키지를 소스 배포판과 wheel로 빌드합니다.</p></dd>
<dt><a href="#uv-publish"><code>uv publish</code></a></dt><dd><p>배포판을 인덱스에 업로드합니다.</p></dd>
<dt><a href="#uv-workspace"><code>uv workspace</code></a></dt><dd><p>uv 워크스페이스를 살펴봅니다.</p></dd>
<dt><a href="#uv-cache"><code>uv cache</code></a></dt><dd><p>uv의 캐시를 관리합니다.</p></dd>
<dt><a href="#uv-self"><code>uv self</code></a></dt><dd><p>uv 실행 파일을 관리합니다.</p></dd>
<dt><a href="#uv-help"><code>uv help</code></a></dt><dd><p>명령의 문서를 표시합니다.</p></dd>
</dl>

## uv auth

인증을 관리합니다.

<h3 class="cli-reference">사용법</h3>

```
uv auth [OPTIONS] <COMMAND>
```

<h3 class="cli-reference">명령</h3>

<dl class="cli-reference"><dt><a href="#uv-auth-login"><code>uv auth login</code></a></dt><dd><p>서비스에 로그인합니다.</p></dd>
<dt><a href="#uv-auth-logout"><code>uv auth logout</code></a></dt><dd><p>서비스에서 로그아웃합니다.</p></dd>
<dt><a href="#uv-auth-token"><code>uv auth token</code></a></dt><dd><p>서비스의 인증 토큰을 표시합니다.</p></dd>
<dt><a href="#uv-auth-dir"><code>uv auth dir</code></a></dt><dd><p>uv 자격 증명 디렉터리의 경로를 표시합니다.</p></dd>
</dl>

### uv auth login

서비스에 로그인합니다.

<h3 class="cli-reference">사용법</h3>

```
uv auth login [OPTIONS] <SERVICE>
```

<h3 class="cli-reference">인수</h3>

<dl class="cli-reference"><dt id="uv-auth-login--service"><a href="#uv-auth-login--service"><code>SERVICE</code></a></dt><dd><p>로그인할 서비스의 도메인 또는 URL입니다.</p>
</dd></dl>

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-auth-login--allow-insecure-host"><a href="#uv-auth-login--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-auth-login--cache-dir"><a href="#uv-auth-login--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-auth-login--color"><a href="#uv-auth-login--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-auth-login--config-file"><a href="#uv-auth-login--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-auth-login--directory"><a href="#uv-auth-login--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-auth-login--help"><a href="#uv-auth-login--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-auth-login--managed-python"><a href="#uv-auth-login--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-auth-login--no-cache"><a href="#uv-auth-login--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-auth-login--no-config"><a href="#uv-auth-login--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-auth-login--no-managed-python"><a href="#uv-auth-login--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-auth-login--no-progress"><a href="#uv-auth-login--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-auth-login--no-python-downloads"><a href="#uv-auth-login--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-auth-login--offline"><a href="#uv-auth-login--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-auth-login--password"><a href="#uv-auth-login--password"><code>--password</code></a> <i>password</i></dt><dd><p>서비스에 사용할 비밀번호입니다.</p>
<p>표준 입력에서 비밀번호를 읽으려면 <code>-</code>를 사용하세요.</p>
</dd><dt id="uv-auth-login--project"><a href="#uv-auth-login--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-auth-login--quiet"><a href="#uv-auth-login--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-auth-login--system-certs"><a href="#uv-auth-login--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-auth-login--tls-ca-store"><a href="#uv-auth-login--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-auth-login--token"><a href="#uv-auth-login--token"><code>--token</code></a>, <code>-t</code> <i>token</i></dt><dd><p>서비스에 사용할 토큰입니다.</p>
<p>사용자 이름은 <code>__token__</code>으로 설정됩니다.</p>
<p>표준 입력에서 토큰을 읽으려면 <code>-</code>를 사용하세요.</p>
</dd><dt id="uv-auth-login--username"><a href="#uv-auth-login--username"><code>--username</code></a>, <code>-u</code> <i>username</i></dt><dd><p>서비스에 사용할 사용자 이름입니다.</p>
</dd><dt id="uv-auth-login--verbose"><a href="#uv-auth-login--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

### uv auth logout

서비스에서 로그아웃합니다.

<h3 class="cli-reference">사용법</h3>

```
uv auth logout [OPTIONS] <SERVICE>
```

<h3 class="cli-reference">인수</h3>

<dl class="cli-reference"><dt id="uv-auth-logout--service"><a href="#uv-auth-logout--service"><code>SERVICE</code></a></dt><dd><p>로그아웃할 서비스의 도메인 또는 URL입니다.</p>
</dd></dl>

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-auth-logout--allow-insecure-host"><a href="#uv-auth-logout--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-auth-logout--cache-dir"><a href="#uv-auth-logout--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-auth-logout--color"><a href="#uv-auth-logout--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-auth-logout--config-file"><a href="#uv-auth-logout--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-auth-logout--directory"><a href="#uv-auth-logout--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-auth-logout--help"><a href="#uv-auth-logout--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-auth-logout--managed-python"><a href="#uv-auth-logout--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-auth-logout--no-cache"><a href="#uv-auth-logout--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-auth-logout--no-config"><a href="#uv-auth-logout--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-auth-logout--no-managed-python"><a href="#uv-auth-logout--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-auth-logout--no-progress"><a href="#uv-auth-logout--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-auth-logout--no-python-downloads"><a href="#uv-auth-logout--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-auth-logout--offline"><a href="#uv-auth-logout--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-auth-logout--project"><a href="#uv-auth-logout--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-auth-logout--quiet"><a href="#uv-auth-logout--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-auth-logout--system-certs"><a href="#uv-auth-logout--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-auth-logout--tls-ca-store"><a href="#uv-auth-logout--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-auth-logout--username"><a href="#uv-auth-logout--username"><code>--username</code></a>, <code>-u</code> <i>username</i></dt><dd><p>로그아웃할 사용자 이름입니다.</p>
</dd><dt id="uv-auth-logout--verbose"><a href="#uv-auth-logout--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

### uv auth token

서비스의 인증 토큰을 표시합니다.

<h3 class="cli-reference">사용법</h3>

```
uv auth token [OPTIONS] <SERVICE>
```

<h3 class="cli-reference">인수</h3>

<dl class="cli-reference"><dt id="uv-auth-token--service"><a href="#uv-auth-token--service"><code>SERVICE</code></a></dt><dd><p>조회할 서비스의 도메인 또는 URL입니다.</p>
</dd></dl>

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-auth-token--allow-insecure-host"><a href="#uv-auth-token--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-auth-token--cache-dir"><a href="#uv-auth-token--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-auth-token--color"><a href="#uv-auth-token--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-auth-token--config-file"><a href="#uv-auth-token--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-auth-token--directory"><a href="#uv-auth-token--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-auth-token--help"><a href="#uv-auth-token--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-auth-token--managed-python"><a href="#uv-auth-token--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-auth-token--no-cache"><a href="#uv-auth-token--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-auth-token--no-config"><a href="#uv-auth-token--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-auth-token--no-managed-python"><a href="#uv-auth-token--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-auth-token--no-progress"><a href="#uv-auth-token--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-auth-token--no-python-downloads"><a href="#uv-auth-token--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-auth-token--offline"><a href="#uv-auth-token--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-auth-token--project"><a href="#uv-auth-token--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-auth-token--quiet"><a href="#uv-auth-token--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-auth-token--system-certs"><a href="#uv-auth-token--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-auth-token--tls-ca-store"><a href="#uv-auth-token--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-auth-token--username"><a href="#uv-auth-token--username"><code>--username</code></a>, <code>-u</code> <i>username</i></dt><dd><p>조회할 사용자 이름입니다.</p>
</dd><dt id="uv-auth-token--verbose"><a href="#uv-auth-token--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

### uv auth dir

uv 자격 증명 디렉터리의 경로를 표시합니다.

기본적으로 자격 증명은 uv 데이터 디렉터리에 저장되며, Unix에서는 `$XDG_DATA_HOME/uv/credentials` 또는 `$HOME/.local/share/uv/credentials`, Windows에서는 `%APPDATA%\uv\data\credentials`입니다.

자격 증명 디렉터리는 `$UV_CREDENTIALS_DIR`로 재정의할 수 있습니다.

자격 증명은 시스템 keyring을 사용하는 네이티브 백엔드가 아니라 일반 텍스트 백엔드를 사용할 때만 이 디렉터리에 저장됩니다.

<h3 class="cli-reference">사용법</h3>

```
uv auth dir [OPTIONS]
```

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-auth-dir--allow-insecure-host"><a href="#uv-auth-dir--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-auth-dir--cache-dir"><a href="#uv-auth-dir--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-auth-dir--color"><a href="#uv-auth-dir--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-auth-dir--config-file"><a href="#uv-auth-dir--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-auth-dir--directory"><a href="#uv-auth-dir--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-auth-dir--help"><a href="#uv-auth-dir--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-auth-dir--managed-python"><a href="#uv-auth-dir--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-auth-dir--no-cache"><a href="#uv-auth-dir--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-auth-dir--no-config"><a href="#uv-auth-dir--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-auth-dir--no-managed-python"><a href="#uv-auth-dir--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-auth-dir--no-progress"><a href="#uv-auth-dir--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-auth-dir--no-python-downloads"><a href="#uv-auth-dir--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-auth-dir--offline"><a href="#uv-auth-dir--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-auth-dir--project"><a href="#uv-auth-dir--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-auth-dir--quiet"><a href="#uv-auth-dir--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-auth-dir--system-certs"><a href="#uv-auth-dir--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-auth-dir--tls-ca-store"><a href="#uv-auth-dir--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-auth-dir--verbose"><a href="#uv-auth-dir--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

## uv run

명령이나 스크립트를 실행합니다.

명령이 Python 환경에서 실행되도록 보장합니다.

`.py`로 끝나는 파일이나 HTTP(S) URL과 함께 사용하면 파일을 스크립트로 취급하여 Python 인터프리터로 실행합니다. 즉, `uv run file.py`는 `uv run python file.py`와 동일합니다. URL의 경우 실행하기 전에 스크립트를 임시로 다운로드합니다. 스크립트에 인라인 의존성 메타데이터가 있으면 격리된 임시 환경에 설치됩니다. `-`와 함께 사용하면 표준 입력에서 입력을 읽어 Python 스크립트로 취급합니다.

프로젝트에서 사용하면 명령을 호출하기 전에 프로젝트 환경을 만들고 업데이트합니다.

프로젝트 밖에서 사용할 때 현재 디렉터리나 상위 디렉터리에서 가상 환경을 찾을 수 있으면 그 환경에서 명령을 실행합니다. 그렇지 않으면 검색된 인터프리터의 환경에서 명령을 실행합니다.

스크립트를 실행할 때는 스크립트의 디렉터리에서 프로젝트나 워크스페이스를 검색합니다. 그렇지 않으면 현재 작업 디렉터리에서 프로젝트나 워크스페이스를 검색합니다.

명령(또는 스크립트) 뒤에 오는 인수는 uv의 인수로 해석되지 않습니다. uv의 모든 옵션은 `uv run --verbose foo`처럼 명령 앞에 지정해야 합니다. 명확하게 하기 위해 `uv run --python 3.12 -- python`처럼 `--`를 사용하여 명령과 uv 옵션을 구분할 수 있습니다.

<h3 class="cli-reference">사용법</h3>

```
uv run [OPTIONS] [COMMAND]
```

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-run--active"><a href="#uv-run--active"><code>--active</code></a></dt><dd><p>프로젝트의 가상 환경보다 활성 가상 환경을 선호합니다.</p>
<p>프로젝트 가상 환경이 활성화되어 있거나 활성화된 가상 환경이 없으면 효과가 없습니다.</p>
</dd><dt id="uv-run--all-extras"><a href="#uv-run--all-extras"><code>--all-extras</code></a></dt><dd><p>모든 선택적 의존성을 포함합니다.</p>
<p>이 옵션은 프로젝트에서 실행할 때만 사용할 수 있습니다.</p>
</dd><dt id="uv-run--all-groups"><a href="#uv-run--all-groups"><code>--all-groups</code></a></dt><dd><p>모든 의존성 그룹의 의존성을 포함합니다.</p>
<p><code>--no-group</code>을 사용하여 특정 그룹을 제외할 수 있습니다.</p>
</dd><dt id="uv-run--all-packages"><a href="#uv-run--all-packages"><code>--all-packages</code></a></dt><dd><p>모든 워크스페이스 멤버가 설치된 상태로 명령을 실행합니다.</p>
<p>워크스페이스의 환경(<code>.venv</code>)이 모든 워크스페이스 멤버를 포함하도록 업데이트됩니다.</p>
<p><code>--extra</code>, <code>--group</code> 또는 관련 옵션으로 지정한 extra나 그룹은 모든 워크스페이스 멤버에 적용됩니다.</p>
</dd><dt id="uv-run--allow-insecure-host"><a href="#uv-run--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-run--cache-dir"><a href="#uv-run--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-run--color"><a href="#uv-run--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-run--compile-bytecode"><a href="#uv-run--compile-bytecode"><code>--compile-bytecode</code></a>, <code>--compile</code></dt><dd><p>설치 후 Python 파일을 바이트코드로 컴파일합니다.</p>
<p>기본적으로 uv는 Python(<code>.py</code>) 파일을 바이트코드(<code>__pycache__/*.pyc</code>)로 컴파일하지 않으며, 대신 모듈을 처음 임포트할 때 지연 방식으로 컴파일이 수행됩니다. CLI 애플리케이션이나 Docker 컨테이너처럼 시작 시간이 중요한 사용 사례에서는 이 옵션을 활성화하여 설치 시간이 길어지는 대신 시작 시간을 줄일 수 있습니다.</p>
<p>활성화하면 설치 작업(예: <code>uv pip install</code>)은 설치되거나 다시 설치된 Python 파일을 컴파일합니다. 동기화 작업을 수행하는 명령(예: <code>uv sync</code> 또는 <code>uv run</code>)은 수정되지 않는 패키지를 포함하여 site-packages 디렉터리 전체를 처리합니다.</p>
<p><code>UV_COMPILE_BYTECODE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-run--config-file"><a href="#uv-run--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-run--config-setting"><a href="#uv-run--config-setting"><code>--config-setting</code></a>, <code>--config-settings</code>, <code>-C</code> <i>config-setting</i></dt><dd><p>PEP 517 빌드 백엔드에 전달할 설정으로, <code>KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-run--config-settings-package"><a href="#uv-run--config-settings-package"><code>--config-settings-package</code></a>, <code>--config-settings-package</code> <i>config-settings-package</i></dt><dd><p>특정 패키지의 PEP 517 빌드 백엔드에 전달할 설정으로, <code>PACKAGE:KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-run--default-index"><a href="#uv-run--default-index"><code>--default-index</code></a> <i>default-index</i></dt><dd><p>기본 패키지 인덱스입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--index</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p><code>UV_DEFAULT_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-run--directory"><a href="#uv-run--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-run--env-file"><a href="#uv-run--env-file"><code>--env-file</code></a> <i>env-file</i></dt><dd><p><code>.env</code> 파일에서 환경 변수를 로드합니다.</p>
<p>여러 번 지정할 수 있으며, 뒤의 파일이 앞의 파일에 정의된 값을 재정의합니다.</p>
<p><code>UV_ENV_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-run--exact"><a href="#uv-run--exact"><code>--exact</code></a></dt><dd><p>불필요한 패키지를 제거하는 정확한 동기화를 수행합니다.</p>
<p>활성화하면 uv는 환경에서 불필요한 패키지를 제거합니다. 기본적으로 <code>uv run</code>은 요구 사항을 충족하는 데 필요한 최소한의 변경만 수행합니다.</p>
</dd><dt id="uv-run--exclude-newer"><a href="#uv-run--exclude-newer"><code>--exclude-newer</code></a> <i>exclude-newer</i></dt><dd><p>후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p>날짜는 패키지 버전의 릴리스 날짜가 아니라 각 개별 배포 아티팩트의 업로드 시각(즉, 각 파일이 패키지 인덱스에 업로드된 시각)과 비교합니다.</p>
<p>RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)을 받습니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p><code>exclude-newer</code>를 비활성화하려면 <code>false</code>를 사용하세요.</p>
<p><code>UV_EXCLUDE_NEWER</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-run--exclude-newer-package"><a href="#uv-run--exclude-newer-package"><code>--exclude-newer-package</code></a> <i>exclude-newer-package</i></dt><dd><p>특정 패키지에 대해 후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p><code>PACKAGE=DATE</code> 형식의 패키지와 날짜 쌍을 받습니다. 여기서 <code>DATE</code>는 RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)입니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-run--extra"><a href="#uv-run--extra"><code>--extra</code></a> <i>extra</i></dt><dd><p>지정한 extra 이름의 선택적 의존성을 포함합니다.</p>
<p>두 번 이상 지정할 수 있습니다.</p>
<p>이 옵션은 프로젝트에서 실행할 때만 사용할 수 있습니다.</p>
</dd><dt id="uv-run--extra-index-url"><a href="#uv-run--extra-index-url"><code>--extra-index-url</code></a> <i>extra-index-url</i></dt><dd><p>(사용 중단: 대신 <code>--index</code>를 사용하세요) <code>--index-url</code>에 더해 사용할 추가 패키지 인덱스 URL입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--index-url</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--extra-index-url</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>UV_EXTRA_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-run--find-links"><a href="#uv-run--find-links"><code>--find-links</code></a>, <code>-f</code> <i>find-links</i></dt><dd><p>레지스트리 인덱스에서 찾은 배포판 외에 후보 배포판을 검색할 위치입니다.</p>
<p>경로인 경우 대상은 최상위 수준에 wheel 파일(<code>.whl</code>) 또는 소스 배포판(예: <code>.tar.gz</code> 또는 <code>.zip</code>) 형태의 패키지를 포함하는 디렉터리여야 합니다.</p>
<p>URL인 경우 페이지는 위에서 설명한 형식을 따르는 패키지 파일 링크의 단순 목록을 포함해야 합니다.</p>
<p><code>UV_FIND_LINKS</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-run--fork-strategy"><a href="#uv-run--fork-strategy"><code>--fork-strategy</code></a> <i>fork-strategy</i></dt><dd><p>Python 버전과 플랫폼에 걸쳐 주어진 패키지의 여러 버전을 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 지원되는 각 Python 버전(<code>requires-python</code>)에 대해 각 패키지의 최신 버전을 선택하도록 최적화하면서, 플랫폼에 걸쳐 선택되는 버전의 수를 최소화합니다.</p>
<p><code>fewest</code>에서는 uv가 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환되는 이전 버전을 선호하여 각 패키지에 대해 선택되는 버전의 수를 최소화합니다.</p>
<p><code>UV_FORK_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>fewest</code>:  각 패키지에 대해 가장 적은 수의 버전을 선택하도록 최적화합니다. 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환된다면 이전 버전을 선호할 수 있습니다.</li>
<li><code>requires-python</code>:  지원되는 각 Python 버전에 대해 각 패키지의 지원되는 최신 버전을 선택하도록 최적화합니다.</li>
</ul></dd><dt id="uv-run--frozen"><a href="#uv-run--frozen"><code>--frozen</code></a></dt><dd><p><code>uv.lock</code> 파일을 업데이트하지 않고 실행합니다 [env: UV_FROZEN=]</p>
<p>잠금 파일이 최신 상태인지 확인하는 대신 잠금 파일의 버전을 기준으로 사용합니다. 잠금 파일이 없으면 uv는 오류와 함께 종료됩니다. <code>pyproject.toml</code>에 아직 잠금 파일에 반영되지 않은 의존성 변경이 있으면 그 변경은 환경에 나타나지 않습니다.</p>
</dd><dt id="uv-run--group"><a href="#uv-run--group"><code>--group</code></a> <i>group</i></dt><dd><p>지정한 의존성 그룹의 의존성을 포함합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-run--gui-script"><a href="#uv-run--gui-script"><code>--gui-script</code></a></dt><dd><p>주어진 경로를 Python GUI 스크립트로 실행합니다.</p>
<p><code>--gui-script</code>를 사용하면 확장자와 관계없이 경로를 PEP 723 스크립트로 파싱하고 <code>pythonw.exe</code>로 실행하려고 시도합니다. Windows에서만 사용할 수 있습니다.</p>
</dd><dt id="uv-run--help"><a href="#uv-run--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-run--index"><a href="#uv-run--index"><code>--index</code></a> <i>index</i></dt><dd><p>기본 인덱스에 더해 의존성을 해석할 때 사용할 인덱스입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--default-index</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--index</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p>상대 경로를 인덱스 이름과 구분하려면 Unix에서는 <code>./</code> 또는 <code>../</code>를, Windows에서는 <code>.\\</code>, <code>..\\</code>, <code>./</code> 또는 <code>../</code>를 사용할 수 있습니다.</p>
<p><code>UV_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-run--index-strategy"><a href="#uv-run--index-strategy"><code>--index-strategy</code></a> <i>index-strategy</i></dt><dd><p>여러 인덱스 URL에 대해 해석할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 주어진 패키지를 사용할 수 있는 첫 번째 인덱스에서 멈추고, 해석을 그 첫 번째 인덱스에 있는 것으로 제한합니다(<code>first-index</code>). 이렇게 하면 공격자가 같은 이름의 악성 패키지를 다른 인덱스에 업로드하는 &quot;의존성 혼동(dependency confusion)&quot; 공격을 방지합니다.</p>
<p><code>UV_INDEX_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>first-index</code>:  주어진 패키지 이름에 일치하는 항목을 반환하는 첫 번째 인덱스의 결과만 사용합니다.</li>
<li><code>unsafe-first-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하되, 첫 번째 인덱스의 버전을 모두 소진한 뒤 다음 인덱스로 넘어갑니다.</li>
<li><code>unsafe-best-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하고 발견된 &quot;최선의&quot; 버전을 선호합니다. 패키지 버전이 여러 인덱스에 있으면 첫 번째 인덱스의 항목만 봅니다.</li>
</ul></dd><dt id="uv-run--index-url"><a href="#uv-run--index-url"><code>--index-url</code></a>, <code>-i</code> <i>index-url</i></dt><dd><p>(사용 중단: 대신 <code>--default-index</code>를 사용하세요) Python 패키지 인덱스의 URL입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--extra-index-url</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>UV_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-run--isolated"><a href="#uv-run--isolated"><code>--isolated</code></a></dt><dd><p>격리된 가상 환경에서 명령을 실행합니다 [env: UV_ISOLATED=]</p>
<p>일반적으로 프로젝트 환경은 성능을 위해 재사용됩니다. 이 옵션은 프로젝트에 새로운 환경을 강제로 사용하여 의존성 간의 엄격한 격리와 요구 사항의 선언을 강제합니다.</p>
<p>프로젝트에는 여전히 편집 가능한 설치가 사용됩니다.</p>
<p><code>--with</code> 또는 <code>--with-requirements</code>와 함께 사용하면 추가 의존성은 여전히 두 번째 환경에 계층화됩니다.</p>
</dd><dt id="uv-run--keyring-provider"><a href="#uv-run--keyring-provider"><code>--keyring-provider</code></a> <i>keyring-provider</i></dt><dd><p>인덱스 URL 인증에 <code>keyring</code> 사용을 시도합니다.</p>
<p>현재는 <code>--keyring-provider subprocess</code>만 지원하며, 이는 uv가 <code>keyring</code> CLI를 사용하여 인증을 처리하도록 구성합니다.</p>
<p>기본값은 <code>disabled</code>입니다.</p>
<p><code>UV_KEYRING_PROVIDER</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disabled</code>:  자격 증명 조회에 keyring을 사용하지 않습니다.</li>
<li><code>subprocess</code>:  자격 증명 조회에 <code>keyring</code> 명령을 사용합니다.</li>
</ul></dd><dt id="uv-run--link-mode"><a href="#uv-run--link-mode"><code>--link-mode</code></a> <i>link-mode</i></dt><dd><p>전역 캐시에서 패키지를 설치할 때 사용할 방법입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>clone</code>(Copy-on-Write라고도 함)이고, Windows에서는 <code>hardlink</code>입니다.</p>
<p>경고: 심볼릭 링크 링크 모드는 캐시와 대상 환경을 긴밀하게 결합하므로 사용을 권장하지 않습니다. 예를 들어 캐시를 비우면(<code>uv cache clean</code>) 기반이 되는 소스 파일이 제거되어 설치된 모든 패키지가 깨집니다. 심볼릭 링크는 주의해서 사용하세요.</p>
<p><code>UV_LINK_MODE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>clone</code>:  소스의 패키지를 대상으로 클론(즉, copy-on-write)합니다.</li>
<li><code>copy</code>:  소스의 패키지를 대상으로 복사합니다.</li>
<li><code>hardlink</code>:  소스의 패키지를 대상으로 하드 링크합니다.</li>
<li><code>symlink</code>:  소스의 패키지를 대상으로 심볼릭 링크합니다.</li>
</ul></dd><dt id="uv-run--locked"><a href="#uv-run--locked"><code>--locked</code></a></dt><dd><p><code>uv.lock</code>이 변경되지 않은 상태로 유지되는지 확인합니다 [env: UV_LOCKED=]</p>
<p>잠금 파일이 최신 상태여야 합니다. 잠금 파일이 없거나 업데이트해야 하면 uv는 오류와 함께 종료됩니다.</p>
</dd><dt id="uv-run--managed-python"><a href="#uv-run--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-run--module"><a href="#uv-run--module"><code>--module</code></a>, <code>-m</code></dt><dd><p>Python 모듈을 실행합니다.</p>
<p><code>python -m &lt;module&gt;</code>과 동일합니다.</p>
</dd><dt id="uv-run--no-binary"><a href="#uv-run--no-binary"><code>--no-binary</code></a></dt><dd><p>미리 빌드된 wheel을 설치하지 않습니다.</p>
<p>주어진 패키지는 소스에서 빌드되어 설치됩니다. 리졸버는 가능한 경우 패키지 메타데이터를 추출하기 위해 여전히 미리 빌드된 wheel을 사용합니다.</p>
<p><code>UV_NO_BINARY</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-run--no-binary-package"><a href="#uv-run--no-binary-package"><code>--no-binary-package</code></a> <i>no-binary-package</i></dt><dd><p>특정 패키지에 대해 미리 빌드된 wheel을 설치하지 않습니다 [env: <code>UV_NO_BINARY_PACKAGE</code>=]</p>
<p>패키지 이름은 환경과 구성의 목록에 추가됩니다. 그 목록과 명령줄에서 앞서 지정한 패키지 이름을 지우려면 <code>:none:</code>을 사용하세요.</p>
</dd><dt id="uv-run--no-build"><a href="#uv-run--no-build"><code>--no-build</code></a></dt><dd><p>소스 배포판을 빌드하지 않습니다.</p>
<p>활성화하면 uv는 이전에 빌드한 소스 배포판의 캐시된 wheel을 재사용하지만, 소스 배포판을 빌드해야 하는 작업은 오류와 함께 종료됩니다. 워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다. 또한 uv는 편집 가능한 요구 사항도 계속 빌드하며, 해당 빌드 백엔드는 임의의 Python 코드를 실행할 수 있습니다.</p>
<p><code>UV_NO_BUILD</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-run--no-build-isolation"><a href="#uv-run--no-build-isolation"><code>--no-build-isolation</code></a></dt><dd><p>소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
<p><code>UV_NO_BUILD_ISOLATION</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-run--no-build-isolation-package"><a href="#uv-run--no-build-isolation-package"><code>--no-build-isolation-package</code></a> <i>no-build-isolation-package</i></dt><dd><p>특정 패키지의 소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 해당 패키지의 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
</dd><dt id="uv-run--no-build-package"><a href="#uv-run--no-build-package"><code>--no-build-package</code></a> <i>no-build-package</i></dt><dd><p>특정 패키지의 소스 배포판을 빌드하지 않습니다 [env: <code>UV_NO_BUILD_PACKAGE</code>=]</p>
<p>워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다.</p>
<p>패키지 이름은 환경과 구성의 목록에 추가됩니다. 그 목록과 명령줄에서 앞서 지정한 패키지 이름을 지우려면 <code>:none:</code>을 사용하세요.</p>
</dd><dt id="uv-run--no-cache"><a href="#uv-run--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-run--no-config"><a href="#uv-run--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-run--no-default-groups"><a href="#uv-run--no-default-groups"><code>--no-default-groups</code></a></dt><dd><p>기본 의존성 그룹을 무시합니다.</p>
<p>uv는 기본적으로 <code>tool.uv.default-groups</code>에 정의된 그룹을 포함합니다. 이 옵션은 이를 비활성화하지만, <code>--group</code>으로 특정 그룹을 여전히 포함할 수 있습니다.</p>
<p><code>UV_NO_DEFAULT_GROUPS</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-run--no-dev"><a href="#uv-run--no-dev"><code>--no-dev</code></a></dt><dd><p>개발 의존성 그룹을 비활성화합니다 [env: UV_NO_DEV=]</p>
<p>이 옵션은 <code>--no-group dev</code>의 별칭입니다. 대신 모든 기본 그룹을 비활성화하려면 <code>--no-default-groups</code>를 참고하세요.</p>
<p>이 옵션은 프로젝트에서 실행할 때만 사용할 수 있습니다.</p>
</dd><dt id="uv-run--no-editable"><a href="#uv-run--no-editable"><code>--no-editable</code></a></dt><dd><p>프로젝트와 워크스페이스 멤버를 포함한 모든 편집 가능한 의존성을 편집 불가능한 형태로 설치합니다 [env: UV_NO_EDITABLE=]</p>
</dd><dt id="uv-run--no-editable-package"><a href="#uv-run--no-editable-package"><code>--no-editable-package</code></a> <i>no-editable-package</i></dt><dd><p>지정한 편집 가능한 패키지를 편집 불가능한 형태로 설치합니다.</p>
</dd><dt id="uv-run--no-env-file"><a href="#uv-run--no-env-file"><code>--no-env-file</code></a></dt><dd><p><code>.env</code> 파일에서 환경 변수를 읽지 않습니다 [env: UV_NO_ENV_FILE=]</p>
</dd><dt id="uv-run--no-extra"><a href="#uv-run--no-extra"><code>--no-extra</code></a> <i>no-extra</i></dt><dd><p><code>--all-extras</code>를 지정한 경우 지정한 선택적 의존성을 제외합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-run--no-group"><a href="#uv-run--no-group"><code>--no-group</code></a> <i>no-group</i></dt><dd><p>지정한 의존성 그룹을 비활성화합니다 [env: <code>UV_NO_GROUP</code>=]</p>
<p>이 옵션은 항상 기본 그룹, <code>--all-groups</code>, <code>--group</code>보다 우선합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-run--no-index"><a href="#uv-run--no-index"><code>--no-index</code></a></dt><dd><p>레지스트리 인덱스(예: PyPI)를 무시하고, 대신 직접 URL 의존성과 <code>--find-links</code>로 제공한 의존성에 의존합니다.</p>
</dd><dt id="uv-run--no-managed-python"><a href="#uv-run--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-run--no-progress"><a href="#uv-run--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-run--no-project"><a href="#uv-run--no-project"><code>--no-project</code></a>, <code>--no_workspace</code></dt><dd><p>프로젝트나 워크스페이스를 검색하지 않습니다.</p>
<p>현재 디렉터리와 상위 디렉터리에서 프로젝트를 검색하는 대신, <code>--with</code> 요구 사항으로 채워진 격리된 임시 환경에서 실행합니다.</p>
<p>가상 환경이 활성화되어 있거나 현재 디렉터리 또는 상위 디렉터리에서 발견되면 프로젝트나 워크스페이스가 없는 것처럼 그 환경을 사용합니다.</p>
<p><code>UV_NO_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-run--no-python-downloads"><a href="#uv-run--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-run--no-require-build-hashes"><a href="#uv-run--no-require-build-hashes"><code>--no-require-build-hashes</code></a></dt><dd><p>모든 빌드 의존성에 해시를 요구하지는 않습니다.</p>
</dd><dt id="uv-run--no-sources"><a href="#uv-run--no-sources"><code>--no-sources</code></a></dt><dd><p>의존성을 해석할 때 <code>tool.uv.sources</code> 테이블을 무시합니다. 워크스페이스, Git, URL 또는 로컬 경로 소스를 사용하는 대신 표준을 준수하는 게시 가능한 패키지 메타데이터를 기준으로 잠그는 데 사용합니다.</p>
<p><code>UV_NO_SOURCES</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-run--no-sources-package"><a href="#uv-run--no-sources-package"><code>--no-sources-package</code></a> <i>no-sources-package</i></dt><dd><p>지정한 패키지에 대해 <code>tool.uv.sources</code> 테이블의 소스를 사용하지 않습니다 [env: <code>UV_NO_SOURCES_PACKAGE</code>=]</p>
</dd><dt id="uv-run--no-sync"><a href="#uv-run--no-sync"><code>--no-sync</code></a></dt><dd><p>가상 환경을 동기화하지 않습니다 [env: UV_NO_SYNC=]</p>
<p>프로젝트 의존성이 무시되므로 <code>--frozen</code>을 함께 적용합니다(즉, 어차피 환경이 동기화되지 않으므로 잠금 파일이 업데이트되지 않습니다).</p>
</dd><dt id="uv-run--offline"><a href="#uv-run--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-run--only-dev"><a href="#uv-run--only-dev"><code>--only-dev</code></a></dt><dd><p>개발 의존성 그룹만 포함합니다.</p>
<p>프로젝트와 그 의존성은 생략됩니다.</p>
<p>이 옵션은 <code>--only-group dev</code>의 별칭입니다. <code>--no-default-groups</code>를 함께 적용합니다.</p>
</dd><dt id="uv-run--only-group"><a href="#uv-run--only-group"><code>--only-group</code></a> <i>only-group</i></dt><dd><p>지정한 의존성 그룹의 의존성만 포함합니다.</p>
<p>프로젝트와 그 의존성은 생략됩니다.</p>
<p>여러 번 지정할 수 있습니다. <code>--no-default-groups</code>를 함께 적용합니다.</p>
</dd><dt id="uv-run--package"><a href="#uv-run--package"><code>--package</code></a> <i>package</i></dt><dd><p>워크스페이스의 특정 패키지에서 명령을 실행합니다.</p>
<p>워크스페이스 멤버가 존재하지 않으면 uv는 오류와 함께 종료됩니다.</p>
</dd><dt id="uv-run--prerelease"><a href="#uv-run--prerelease"><code>--prerelease</code></a> <i>prerelease</i></dt><dd><p>사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 안정 버전 후보를 선호하며, 활성 제약 조건을 충족하는 모든 안정 버전 후보가 거부된 뒤에만 사전 릴리스로 대체합니다(<code>if-necessary</code>).</p>
<p><code>UV_PRERELEASE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disallow</code>:  모든 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>allow</code>:  모든 사전 릴리스 버전을 허용합니다.</li>
<li><code>if-necessary</code>:  안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다.</li>
<li><code>explicit</code>:  명시적인 사전 릴리스 지정자가 있는 직접 관리하는(first-party) 패키지에 대해 안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다. 다른 모든 패키지에는 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>if-necessary-or-explicit</code>:  <code>if-necessary</code>의 사용 중단된 별칭입니다.</li>
</ul></dd><dt id="uv-run--prerelease-package"><a href="#uv-run--prerelease-package"><code>--prerelease-package</code></a> <i>prerelease-package</i></dt><dd><p>특정 패키지의 사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p><code>PACKAGE=MODE</code> 형식의 패키지와 모드 쌍을 받습니다. 여기서 <code>MODE</code>는 <code>--prerelease</code>가 받는 모든 값입니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-run--project"><a href="#uv-run--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-run--python"><a href="#uv-run--python"><code>--python</code></a>, <code>-p</code> <i>python</i></dt><dd><p>실행 환경에 사용할 Python 인터프리터입니다.</p>
<p>검색된 환경이 인터프리터 요청을 충족하면 그 환경을 사용합니다.</p>
<p>지원되는 요청 형식을 보려면 <a href="#uv-python">uv python</a>을 참고하세요.</p>
<p><code>UV_PYTHON</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-run--python-platform"><a href="#uv-run--python-platform"><code>--python-platform</code></a> <i>python-platform</i></dt><dd><p>요구 사항을 설치할 대상 플랫폼입니다.</p>
<p><code>x86_64-unknown-linux-gnu</code> 또는 <code>aarch64-apple-darwin</code>처럼 대상 플랫폼을 CPU, 공급업체, 운영 체제 이름으로 설명하는 문자열인 &quot;타깃 트리플(target triple)&quot;로 나타냅니다.</p>
<p>macOS(Darwin)를 대상으로 할 때 기본 최소 버전은 <code>13.0</code>입니다. 다른 최소 버전(예: <code>14.0</code>)을 지정하려면 <code>MACOSX_DEPLOYMENT_TARGET</code>을 사용하세요.</p>
<p>iOS를 대상으로 할 때 기본 최소 버전은 <code>13.0</code>입니다. 다른 최소 버전(예: <code>14.0</code>)을 지정하려면 <code>IPHONEOS_DEPLOYMENT_TARGET</code>을 사용하세요.</p>
<p>Android를 대상으로 할 때 기본 최소 Android API 수준은 <code>24</code>입니다. 다른 최소 버전(예: <code>26</code>)을 지정하려면 <code>ANDROID_API_LEVEL</code>을 사용하세요.</p>
<p>경고: 지정하면 uv는 <em>대상</em> 플랫폼과 호환되는 wheel을 선택하므로, 설치된 배포판이 <em>현재</em> 플랫폼과 호환되지 않을 수 있습니다. 반대로 소스에서 빌드한 배포판은 <em>현재</em> 플랫폼용으로 빌드되므로 <em>대상</em> 플랫폼과 호환되지 않을 수 있습니다. <code>--python-platform</code> 옵션은 고급 사용 사례를 위한 것입니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>windows</code>:  Windows의 기본 타깃인 <code>x86_64-pc-windows-msvc</code>의 별칭입니다.</li>
<li><code>linux</code>:  Linux의 기본 타깃인 <code>x86_64-unknown-linux-gnu</code>의 별칭입니다.</li>
<li><code>macos</code>:  macOS의 기본 타깃인 <code>aarch64-apple-darwin</code>의 별칭입니다.</li>
<li><code>x86_64-pc-windows-msvc</code>:  64비트 x86 Windows 타깃입니다.</li>
<li><code>aarch64-pc-windows-msvc</code>:  ARM64 Windows 타깃입니다.</li>
<li><code>i686-pc-windows-msvc</code>:  32비트 x86 Windows 타깃입니다.</li>
<li><code>x86_64-unknown-linux-gnu</code>:  x86 Linux 타깃입니다. <code>x86_64-manylinux_2_28</code>과 동일합니다.</li>
<li><code>aarch64-apple-darwin</code>:  Apple Silicon 기기에서 볼 수 있는 ARM 기반 macOS 타깃입니다.</li>
<li><code>x86_64-apple-darwin</code>:  x86 macOS 타깃입니다.</li>
<li><code>aarch64-unknown-linux-gnu</code>:  ARM64 Linux 타깃입니다. <code>aarch64-manylinux_2_28</code>과 동일합니다.</li>
<li><code>aarch64-unknown-linux-musl</code>:  ARM64 Linux 타깃입니다.</li>
<li><code>x86_64-unknown-linux-musl</code>:  <code>x86_64</code> Linux 타깃입니다.</li>
<li><code>riscv64-unknown-linux</code>:  RISCV64 Linux 타깃입니다.</li>
<li><code>x86_64-manylinux2014</code>:  <code>manylinux2014</code> 플랫폼용 <code>x86_64</code> 타깃입니다. <code>x86_64-manylinux_2_17</code>과 동일합니다.</li>
<li><code>x86_64-manylinux_2_17</code>:  <code>manylinux_2_17</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_28</code>:  <code>manylinux_2_28</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_31</code>:  <code>manylinux_2_31</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_32</code>:  <code>manylinux_2_32</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_33</code>:  <code>manylinux_2_33</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_34</code>:  <code>manylinux_2_34</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_35</code>:  <code>manylinux_2_35</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_36</code>:  <code>manylinux_2_36</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_37</code>:  <code>manylinux_2_37</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_38</code>:  <code>manylinux_2_38</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_39</code>:  <code>manylinux_2_39</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_40</code>:  <code>manylinux_2_40</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>aarch64-manylinux2014</code>:  <code>manylinux2014</code> 플랫폼용 ARM64 타깃입니다. <code>aarch64-manylinux_2_17</code>과 동일합니다.</li>
<li><code>aarch64-manylinux_2_17</code>:  <code>manylinux_2_17</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_28</code>:  <code>manylinux_2_28</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_31</code>:  <code>manylinux_2_31</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_32</code>:  <code>manylinux_2_32</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_33</code>:  <code>manylinux_2_33</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_34</code>:  <code>manylinux_2_34</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_35</code>:  <code>manylinux_2_35</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_36</code>:  <code>manylinux_2_36</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_37</code>:  <code>manylinux_2_37</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_38</code>:  <code>manylinux_2_38</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_39</code>:  <code>manylinux_2_39</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_40</code>:  <code>manylinux_2_40</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-linux-android</code>:  ARM64 Android 타깃입니다.</li>
<li><code>x86_64-linux-android</code>:  <code>x86_64</code> Android 타깃입니다.</li>
<li><code>wasm32-pyodide2024</code>:  Pyodide 2024 플랫폼을 사용하는 wasm32 타깃입니다. Python 3.12와 함께 사용하기 위한 것입니다. <a href="https://pyodide.org/en/stable/development/abi/312.html">https://pyodide.org/en/stable/development/abi/312.html</a>을 참고하세요.</li>
<li><code>wasm32-pyodide2025</code>:  Pyodide 2025 플랫폼을 사용하는 wasm32 타깃입니다. Python 3.13과 함께 사용하기 위한 것입니다. <a href="https://pyodide.org/en/stable/development/abi/313.html">https://pyodide.org/en/stable/development/abi/313.html</a>을 참고하세요.</li>
<li><code>wasm32-pyemscripten_2026_0</code>:  <code>pyemscripten_2026_0</code> 플랫폼을 사용하는 wasm32 타깃입니다. Python 3.14와 함께 사용하기 위한 것입니다. <a href="https://pyodide.org/en/stable/development/abi/314.html">https://pyodide.org/en/stable/development/abi/314.html</a>을 참고하세요.</li>
<li><code>arm64-apple-ios</code>:  iOS 기기용 ARM64 타깃입니다.</li>
<li><code>arm64-apple-ios-simulator</code>:  iOS 시뮬레이터용 ARM64 타깃입니다.</li>
<li><code>x86_64-apple-ios-simulator</code>:  iOS 시뮬레이터용 <code>x86_64</code> 타깃입니다.</li>
</ul></dd><dt id="uv-run--quiet"><a href="#uv-run--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-run--refresh"><a href="#uv-run--refresh"><code>--refresh</code></a></dt><dd><p>캐시된 모든 데이터를 새로 고칩니다.</p>
</dd><dt id="uv-run--refresh-package"><a href="#uv-run--refresh-package"><code>--refresh-package</code></a> <i>refresh-package</i></dt><dd><p>특정 패키지의 캐시된 데이터를 새로 고칩니다.</p>
</dd><dt id="uv-run--reinstall"><a href="#uv-run--reinstall"><code>--reinstall</code></a>, <code>--force-reinstall</code></dt><dd><p>이미 설치되어 있는지와 관계없이 모든 패키지를 다시 설치합니다. <code>--refresh</code>를 함께 적용합니다.</p>
</dd><dt id="uv-run--reinstall-package"><a href="#uv-run--reinstall-package"><code>--reinstall-package</code></a> <i>reinstall-package</i></dt><dd><p>이미 설치되어 있는지와 관계없이 특정 패키지를 다시 설치합니다. <code>--refresh-package</code>를 함께 적용합니다.</p>
</dd><dt id="uv-run--require-build-hashes"><a href="#uv-run--require-build-hashes"><code>--require-build-hashes</code></a></dt><dd><p>모든 빌드 의존성에 해시를 요구합니다.</p>
<p>해시는 <code>tool.uv.build-constraint-dependencies</code> 또는 <code>build-system.requires</code>의 URL 프래그먼트(예: <code>#sha256=...</code>)로 제공할 수 있습니다. 런타임 의존성에는 해시를 요구하지 않습니다.</p>
<p>이 옵션은 <code>--require-hashes</code>와 별개입니다. 그 옵션은 <code>uv pip</code> 설치에서는 런타임 요구 사항에 적용되고, <code>uv build</code>에서는 명령줄 빌드 제약 조건에 적용됩니다.</p>
<p>번들로 포함된 <code>uv_build</code> 백엔드는 uv 실행 파일의 일부이므로 uv가 이를 사용할 때는 해시가 필요하지 않습니다. 빌드 격리를 비활성화하면 빌드 의존성이 이미 설치되어 있어야 하며 그 해시는 확인하지 않습니다.</p>
</dd><dt id="uv-run--resolution"><a href="#uv-run--resolution"><code>--resolution</code></a> <i>resolution</i></dt><dd><p>주어진 패키지 요구 사항에 대해 호환되는 여러 버전 중에서 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 각 패키지의 호환되는 최신 버전을 사용합니다(<code>highest</code>).</p>
<p><code>UV_RESOLUTION</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>highest</code>:  각 패키지의 호환되는 가장 높은 버전으로 해석합니다.</li>
<li><code>lowest</code>:  각 패키지의 호환되는 가장 낮은 버전으로 해석합니다.</li>
<li><code>lowest-direct</code>:  직접 의존성은 호환되는 가장 낮은 버전으로, 전이 의존성은 호환되는 가장 높은 버전으로 해석합니다.</li>
</ul></dd><dt id="uv-run--script"><a href="#uv-run--script"><code>--script</code></a>, <code>-s</code></dt><dd><p>주어진 경로를 Python 스크립트로 실행합니다.</p>
<p><code>--script</code>를 사용하면 확장자와 관계없이 경로를 PEP 723 스크립트로 파싱하려고 시도합니다.</p>
</dd><dt id="uv-run--system-certs"><a href="#uv-run--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-run--tls-ca-store"><a href="#uv-run--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-run--upgrade"><a href="#uv-run--upgrade"><code>--upgrade</code></a>, <code>-U</code></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 패키지 업그레이드를 허용합니다. <code>--refresh</code>를 함께 적용합니다.</p>
</dd><dt id="uv-run--upgrade-group"><a href="#uv-run--upgrade-group"><code>--upgrade-group</code></a> <i>upgrade-group</i></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 의존성 그룹에 있는 모든 패키지의 업그레이드를 허용합니다.</p>
</dd><dt id="uv-run--upgrade-package"><a href="#uv-run--upgrade-package"><code>--upgrade-package</code></a>, <code>-P</code> <i>upgrade-package</i></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 특정 패키지의 업그레이드를 허용합니다. <code>--refresh-package</code>를 함께 적용합니다.</p>
</dd><dt id="uv-run--verbose"><a href="#uv-run--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd><dt id="uv-run--with"><a href="#uv-run--with"><code>--with</code></a>, <code>-w</code> <i>with</i></dt><dd><p>주어진 패키지를 설치한 상태로 실행합니다.</p>
<p>프로젝트에서 사용하면 이 의존성은 별도의 임시 환경에서 프로젝트 환경 위에 계층화됩니다. 이 의존성은 프로젝트가 지정한 의존성과 충돌해도 됩니다.</p>
</dd><dt id="uv-run--with-editable"><a href="#uv-run--with-editable"><code>--with-editable</code></a> <i>with-editable</i></dt><dd><p>주어진 패키지를 편집 가능 모드로 설치한 상태로 실행합니다.</p>
<p>프로젝트에서 사용하면 이 의존성은 별도의 임시 환경에서 프로젝트 환경 위에 계층화됩니다. 이 의존성은 프로젝트가 지정한 의존성과 충돌해도 됩니다.</p>
</dd><dt id="uv-run--with-requirements"><a href="#uv-run--with-requirements"><code>--with-requirements</code></a> <i>with-requirements</i></dt><dd><p>주어진 파일에 나열된 패키지를 설치한 상태로 실행합니다.</p>
<p>지원되는 형식은 <code>requirements.txt</code>, 인라인 메타데이터가 있는 <code>.py</code> 파일, <code>pylock.toml</code>입니다.</p>
<p><code>--with</code>와 같은 환경 의미 체계가 적용됩니다.</p>
<p><code>pyproject.toml</code>, <code>setup.py</code> 또는 <code>setup.cfg</code> 파일은 사용할 수 없습니다.</p>
</dd></dl>

## uv init

새 프로젝트를 만듭니다.

`pyproject.toml` 명세를 따릅니다.

대상 위치에 `pyproject.toml`이 이미 있으면 uv는 오류와 함께 종료됩니다.

대상 경로의 상위 디렉터리 중 어디에서든 `pyproject.toml`이 발견되면 프로젝트가 상위 프로젝트의 워크스페이스 멤버로 추가됩니다.

일부 프로젝트 상태는 필요할 때까지 만들어지지 않습니다. 예를 들어 프로젝트 가상 환경(`.venv`)과 잠금 파일(`uv.lock`)은 첫 번째 동기화 중에 지연 방식으로 만들어집니다.

<h3 class="cli-reference">사용법</h3>

```
uv init [OPTIONS] [PATH]
```

<h3 class="cli-reference">인수</h3>

<dl class="cli-reference"><dt id="uv-init--path"><a href="#uv-init--path"><code>PATH</code></a></dt><dd><p>프로젝트/스크립트에 사용할 경로입니다.</p>
<p>앱이나 라이브러리를 초기화할 때는 기본값이 현재 작업 디렉터리이며, 스크립트를 초기화할 때는 필수입니다. 상대 경로와 절대 경로를 받습니다.</p>
<p>대상 경로의 상위 디렉터리 중 어디에서든 <code>pyproject.toml</code>이 발견되면 <code>--no-workspace</code>를 지정하지 않는 한 프로젝트가 상위 프로젝트의 워크스페이스 멤버로 추가됩니다.</p>
</dd></dl>

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-init--allow-insecure-host"><a href="#uv-init--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-init--app"><a href="#uv-init--app"><code>--app</code></a>, <code>--application</code></dt><dd><p>애플리케이션용 프로젝트를 만듭니다.</p>
<p>이 프로젝트 유형은 웹 서버, 스크립트, 명령줄 인터페이스를 위한 것입니다.</p>
<p>애플리케이션은 기본적으로 패키지로 구성됩니다. 패키지로 구성하지 않은 애플리케이션을 만들려면 <code>--no-package</code>를 사용하세요.</p>
</dd><dt id="uv-init--author-from"><a href="#uv-init--author-from"><code>--author-from</code></a> <i>author-from</i></dt><dd><p><code>pyproject.toml</code>의 <code>authors</code> 필드를 채웁니다.</p>
<p>기본적으로 uv는 몇 가지 출처(예: Git)에서 작성자 정보를 추론하려고 시도합니다(<code>auto</code>). Git 구성에서만 추론하려면 <code>--author-from git</code>을 사용하세요. 작성자 정보를 추론하지 않으려면 <code>--author-from none</code>을 사용하세요.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  몇 가지 출처(예: Git)에서 작성자 정보를 자동으로 가져옵니다.</li>
<li><code>git</code>:  Git 구성에서만 작성자 정보를 가져옵니다.</li>
<li><code>none</code>:  작성자 정보를 추론하지 않습니다.</li>
</ul></dd><dt id="uv-init--bare"><a href="#uv-init--bare"><code>--bare</code></a></dt><dd><p><code>pyproject.toml</code>만 만듭니다.</p>
<p><code>README.md</code>, <code>src/</code> 트리, <code>.python-version</code> 파일 등 추가 파일의 생성을 비활성화합니다.</p>
<p><code>[build-system]</code> 테이블은 <code>--package</code> 또는 <code>--build-backend</code>를 사용할 때만 만들어집니다.</p>
<p><code>--script</code>와 함께 사용하면 스크립트에는 인라인 메타데이터 헤더만 포함됩니다.</p>
</dd><dt id="uv-init--build-backend"><a href="#uv-init--build-backend"><code>--build-backend</code></a> <i>build-backend</i></dt><dd><p>선택한 빌드 백엔드로 프로젝트를 초기화합니다 [env: UV_INIT_BUILD_BACKEND=]</p>
<p>암시적으로 <code>--package</code>를 설정합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>uv</code>:  uv를 프로젝트 빌드 백엔드로 사용합니다.</li>
<li><code>hatch</code>:  <a href="https://pypi.org/project/hatchling">hatchling</a>을 프로젝트 빌드 백엔드로 사용합니다.</li>
<li><code>flit</code>:  <a href="https://pypi.org/project/flit-core">flit-core</a>를 프로젝트 빌드 백엔드로 사용합니다.</li>
<li><code>pdm</code>:  <a href="https://pypi.org/project/pdm-backend">pdm-backend</a>를 프로젝트 빌드 백엔드로 사용합니다.</li>
<li><code>poetry</code>:  <a href="https://pypi.org/project/poetry-core">poetry-core</a>를 프로젝트 빌드 백엔드로 사용합니다.</li>
<li><code>setuptools</code>:  <a href="https://pypi.org/project/setuptools">setuptools</a>를 프로젝트 빌드 백엔드로 사용합니다.</li>
<li><code>maturin</code>:  <a href="https://pypi.org/project/maturin">maturin</a>을 프로젝트 빌드 백엔드로 사용합니다.</li>
<li><code>scikit</code>:  <a href="https://pypi.org/project/scikit-build-core">scikit-build-core</a>를 프로젝트 빌드 백엔드로 사용합니다.</li>
</ul></dd><dt id="uv-init--cache-dir"><a href="#uv-init--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-init--color"><a href="#uv-init--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-init--config-file"><a href="#uv-init--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-init--description"><a href="#uv-init--description"><code>--description</code></a> <i>description</i></dt><dd><p>프로젝트 설명을 설정합니다.</p>
</dd><dt id="uv-init--directory"><a href="#uv-init--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-init--help"><a href="#uv-init--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-init--lib"><a href="#uv-init--lib"><code>--lib</code></a>, <code>--library</code></dt><dd><p>라이브러리용 프로젝트를 만듭니다.</p>
<p>라이브러리는 Python 패키지로 빌드하고 배포하기 위한 프로젝트입니다.</p>
</dd><dt id="uv-init--managed-python"><a href="#uv-init--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-init--name"><a href="#uv-init--name"><code>--name</code></a> <i>name</i></dt><dd><p>프로젝트의 이름입니다.</p>
<p>기본값은 디렉터리의 이름입니다.</p>
</dd><dt id="uv-init--no-cache"><a href="#uv-init--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-init--no-config"><a href="#uv-init--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-init--no-description"><a href="#uv-init--no-description"><code>--no-description</code></a></dt><dd><p>프로젝트의 설명을 비활성화합니다.</p>
</dd><dt id="uv-init--no-managed-python"><a href="#uv-init--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-init--no-package"><a href="#uv-init--no-package"><code>--no-package</code></a></dt><dd><p>프로젝트를 Python 패키지로 빌드하도록 설정하지 않습니다.</p>
<p>이 옵션은 모듈로 임포트할 수 없고 <code>[build-system]</code> 항목이 없는 평면 디렉터리로 프로젝트 구조를 만듭니다. 패키지로 배포할 것으로 예상되지 않는 애플리케이션에 사용할 수 있습니다.</p>
</dd><dt id="uv-init--no-pin-python"><a href="#uv-init--no-pin-python"><code>--no-pin-python</code></a></dt><dd><p>프로젝트에 <code>.python-version</code> 파일을 만들지 않습니다.</p>
<p>기본적으로 uv는 검색된 Python 인터프리터의 마이너 버전이 들어 있는 <code>.python-version</code> 파일을 만들며, 이후의 uv 명령은 그 버전을 사용하게 됩니다.</p>
</dd><dt id="uv-init--no-progress"><a href="#uv-init--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-init--no-python-downloads"><a href="#uv-init--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-init--no-readme"><a href="#uv-init--no-readme"><code>--no-readme</code></a></dt><dd><p><code>README.md</code> 파일을 만들지 않습니다.</p>
</dd><dt id="uv-init--no-workspace"><a href="#uv-init--no-workspace"><code>--no-workspace</code></a>, <code>--no-project</code></dt><dd><p>워크스페이스를 검색하지 않고 독립된 프로젝트를 만듭니다.</p>
<p>기본적으로 uv는 현재 디렉터리나 상위 디렉터리에서 워크스페이스를 검색합니다.</p>
</dd><dt id="uv-init--offline"><a href="#uv-init--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-init--package"><a href="#uv-init--package"><code>--package</code></a></dt><dd><p>프로젝트를 Python 패키지로 빌드하도록 설정합니다.</p>
<p>프로젝트에 <code>[build-system]</code>을 정의합니다.</p>
<p>이것이 기본 동작입니다.</p>
</dd><dt id="uv-init--project"><a href="#uv-init--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-init--python"><a href="#uv-init--python"><code>--python</code></a>, <code>-p</code> <i>python</i></dt><dd><p>지원되는 최소 Python 버전을 결정하는 데 사용할 Python 인터프리터입니다.</p>
<p>지원되는 요청 형식을 보려면 <a href="#uv-python">uv python</a>을 참고하세요.</p>
<p><code>UV_PYTHON</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-init--quiet"><a href="#uv-init--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-init--script"><a href="#uv-init--script"><code>--script</code></a></dt><dd><p>스크립트를 만듭니다.</p>
<p>스크립트는 PEP 723 명세에 정의된 대로 의존성과 Python 버전 요구 사항을 나열하는 메타데이터가 내장된 독립 실행형 파일입니다.</p>
<p>PEP 723 스크립트는 <code>uv run</code>으로 직접 실행할 수 있습니다.</p>
<p>기본적으로 시스템 Python 버전에 대한 요구 사항을 추가합니다. 다른 Python 버전 요구 사항을 지정하려면 <code>--python</code>을 사용하세요.</p>
</dd><dt id="uv-init--system-certs"><a href="#uv-init--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-init--tls-ca-store"><a href="#uv-init--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-init--vcs"><a href="#uv-init--vcs"><code>--vcs</code></a> <i>vcs</i></dt><dd><p>프로젝트의 버전 관리 시스템을 초기화합니다.</p>
<p>기본적으로 uv는 Git 저장소를 초기화합니다(<code>git</code>). 버전 관리 시스템을 초기화하지 않도록 명시하려면 <code>--vcs none</code>을 사용하세요.</p>
<p>가능한 값:</p>
<ul>
<li><code>git</code>:  버전 관리에 Git을 사용합니다.</li>
<li><code>none</code>:  버전 관리 시스템을 사용하지 않습니다.</li>
</ul></dd><dt id="uv-init--verbose"><a href="#uv-init--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

## uv add

프로젝트에 의존성을 추가합니다.

의존성은 프로젝트의 `pyproject.toml` 파일에 추가됩니다.

주어진 의존성이 이미 있으면 새 버전 지정자로 업데이트됩니다. 다만 기존 지정자와 다른 마커를 포함하는 경우에는 그 의존성에 대한 다른 항목이 추가됩니다.

추가된 의존성을 반영하도록 잠금 파일과 프로젝트 환경이 업데이트됩니다. 잠금 파일 업데이트를 건너뛰려면 `--frozen`을 사용하세요. 환경 업데이트를 건너뛰려면 `--no-sync`를 사용하세요.

요청한 의존성 중 하나라도 찾을 수 없으면 uv는 오류와 함께 종료됩니다. 다만 `--frozen` 플래그를 지정한 경우 uv는 의존성이 존재하는지, 프로젝트와 호환되는지 확인하지 않고 그대로 추가합니다.

uv는 현재 디렉터리나 상위 디렉터리에서 프로젝트를 검색합니다. 프로젝트를 찾을 수 없으면 uv는 오류와 함께 종료됩니다.

<h3 class="cli-reference">사용법</h3>

```
uv add [OPTIONS] <PACKAGES|--requirements <REQUIREMENTS>>
```

<h3 class="cli-reference">인수</h3>

<dl class="cli-reference"><dt id="uv-add--packages"><a href="#uv-add--packages"><code>PACKAGES</code></a></dt><dd><p>추가할 패키지로, PEP 508 요구 사항으로 지정합니다(예: <code>ruff==0.5.0</code>)</p>
</dd></dl>

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-add--active"><a href="#uv-add--active"><code>--active</code></a></dt><dd><p>프로젝트의 가상 환경보다 활성 가상 환경을 선호합니다.</p>
<p>프로젝트 가상 환경이 활성화되어 있거나 활성화된 가상 환경이 없으면 효과가 없습니다.</p>
</dd><dt id="uv-add--allow-insecure-host"><a href="#uv-add--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-add--bounds"><a href="#uv-add--bounds"><code>--bounds</code></a> <i>bounds</i></dt><dd><p>의존성을 추가할 때 사용할 버전 지정자의 종류입니다.</p>
<p>프로젝트에 의존성을 추가할 때 제약 조건이나 URL을 제공하지 않으면, 호환되는 최신 패키지 버전을 기준으로 제약 조건이 추가됩니다. 기본적으로 <code>&gt;=1.2.3</code>과 같은 하한 제약 조건을 사용합니다.</p>
<p><code>--frozen</code>을 지정하면 해석을 수행하지 않으며, 의존성은 항상 제약 조건 없이 추가됩니다.</p>
<p>이 옵션은 미리 보기 상태이며 향후 어떤 릴리스에서든 변경될 수 있습니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>lower</code>:  하한만 지정합니다. 예: <code>&gt;=1.2.3</code></li>
<li><code>major</code>:  semver의 캐럿과 비슷하게 같은 메이저 버전을 허용합니다. 예: <code>&gt;=1.2.3, &lt;2.0.0</code></li>
<li><code>minor</code>:  semver의 틸드와 비슷하게 같은 마이너 버전을 허용합니다. 예: <code>&gt;=1.2.3, &lt;1.3.0</code></li>
<li><code>exact</code>:  정확한 버전으로 고정합니다. 예: <code>==1.2.3</code></li>
</ul></dd><dt id="uv-add--branch"><a href="#uv-add--branch"><code>--branch</code></a> <i>branch</i></dt><dd><p>Git에서 의존성을 추가할 때 사용할 브랜치입니다.</p>
</dd><dt id="uv-add--cache-dir"><a href="#uv-add--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-add--color"><a href="#uv-add--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-add--compile-bytecode"><a href="#uv-add--compile-bytecode"><code>--compile-bytecode</code></a>, <code>--compile</code></dt><dd><p>설치 후 Python 파일을 바이트코드로 컴파일합니다.</p>
<p>기본적으로 uv는 Python(<code>.py</code>) 파일을 바이트코드(<code>__pycache__/*.pyc</code>)로 컴파일하지 않으며, 대신 모듈을 처음 임포트할 때 지연 방식으로 컴파일이 수행됩니다. CLI 애플리케이션이나 Docker 컨테이너처럼 시작 시간이 중요한 사용 사례에서는 이 옵션을 활성화하여 설치 시간이 길어지는 대신 시작 시간을 줄일 수 있습니다.</p>
<p>활성화하면 설치 작업(예: <code>uv pip install</code>)은 설치되거나 다시 설치된 Python 파일을 컴파일합니다. 동기화 작업을 수행하는 명령(예: <code>uv sync</code> 또는 <code>uv run</code>)은 수정되지 않는 패키지를 포함하여 site-packages 디렉터리 전체를 처리합니다.</p>
<p><code>UV_COMPILE_BYTECODE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-add--config-file"><a href="#uv-add--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-add--config-setting"><a href="#uv-add--config-setting"><code>--config-setting</code></a>, <code>--config-settings</code>, <code>-C</code> <i>config-setting</i></dt><dd><p>PEP 517 빌드 백엔드에 전달할 설정으로, <code>KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-add--config-settings-package"><a href="#uv-add--config-settings-package"><code>--config-settings-package</code></a>, <code>--config-settings-package</code> <i>config-settings-package</i></dt><dd><p>특정 패키지의 PEP 517 빌드 백엔드에 전달할 설정으로, <code>PACKAGE:KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-add--constraints"><a href="#uv-add--constraints"><code>--constraints</code></a>, <code>--constraint</code>, <code>-c</code> <i>constraints</i></dt><dd><p>주어진 요구 사항 파일을 사용하여 버전을 제한합니다 [env: <code>UV_CONSTRAINT</code>=]</p>
<p>제약 조건 파일은 설치되는 요구 사항의 <em>버전</em>만 제어하는 <code>requirements.txt</code> 형태의 파일입니다. 제약 조건은 프로젝트의 <code>pyproject.toml</code> 파일에 추가되지 <em>않지만</em>, 의존성 해석 중에는 <em>적용됩니다</em>.</p>
<p>pip의 <code>--constraint</code> 옵션과 동일합니다.</p>
</dd><dt id="uv-add--default-index"><a href="#uv-add--default-index"><code>--default-index</code></a> <i>default-index</i></dt><dd><p>기본 패키지 인덱스입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--index</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p><code>UV_DEFAULT_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-add--dev"><a href="#uv-add--dev"><code>--dev</code></a></dt><dd><p>요구 사항을 개발 의존성 그룹에 추가합니다 [env: UV_DEV=]</p>
<p>이 옵션은 <code>--group dev</code>의 별칭입니다.</p>
</dd><dt id="uv-add--directory"><a href="#uv-add--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-add--editable"><a href="#uv-add--editable"><code>--editable</code></a></dt><dd><p>요구 사항을 편집 가능한 형태로 추가합니다.</p>
</dd><dt id="uv-add--exclude-newer"><a href="#uv-add--exclude-newer"><code>--exclude-newer</code></a> <i>exclude-newer</i></dt><dd><p>후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p>날짜는 패키지 버전의 릴리스 날짜가 아니라 각 개별 배포 아티팩트의 업로드 시각(즉, 각 파일이 패키지 인덱스에 업로드된 시각)과 비교합니다.</p>
<p>RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)을 받습니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p><code>exclude-newer</code>를 비활성화하려면 <code>false</code>를 사용하세요.</p>
<p><code>UV_EXCLUDE_NEWER</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-add--exclude-newer-package"><a href="#uv-add--exclude-newer-package"><code>--exclude-newer-package</code></a> <i>exclude-newer-package</i></dt><dd><p>특정 패키지에 대해 후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p><code>PACKAGE=DATE</code> 형식의 패키지와 날짜 쌍을 받습니다. 여기서 <code>DATE</code>는 RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)입니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-add--extra"><a href="#uv-add--extra"><code>--extra</code></a> <i>extra</i></dt><dd><p>의존성에 활성화할 extra입니다.</p>
<p>두 번 이상 지정할 수 있습니다.</p>
<p>이 의존성을 선택적 extra에 추가하려면 대신 <code>--optional</code>을 참고하세요.</p>
</dd><dt id="uv-add--extra-index-url"><a href="#uv-add--extra-index-url"><code>--extra-index-url</code></a> <i>extra-index-url</i></dt><dd><p>(사용 중단: 대신 <code>--index</code>를 사용하세요) <code>--index-url</code>에 더해 사용할 추가 패키지 인덱스 URL입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--index-url</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--extra-index-url</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>UV_EXTRA_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-add--find-links"><a href="#uv-add--find-links"><code>--find-links</code></a>, <code>-f</code> <i>find-links</i></dt><dd><p>레지스트리 인덱스에서 찾은 배포판 외에 후보 배포판을 검색할 위치입니다.</p>
<p>경로인 경우 대상은 최상위 수준에 wheel 파일(<code>.whl</code>) 또는 소스 배포판(예: <code>.tar.gz</code> 또는 <code>.zip</code>) 형태의 패키지를 포함하는 디렉터리여야 합니다.</p>
<p>URL인 경우 페이지는 위에서 설명한 형식을 따르는 패키지 파일 링크의 단순 목록을 포함해야 합니다.</p>
<p><code>UV_FIND_LINKS</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-add--fork-strategy"><a href="#uv-add--fork-strategy"><code>--fork-strategy</code></a> <i>fork-strategy</i></dt><dd><p>Python 버전과 플랫폼에 걸쳐 주어진 패키지의 여러 버전을 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 지원되는 각 Python 버전(<code>requires-python</code>)에 대해 각 패키지의 최신 버전을 선택하도록 최적화하면서, 플랫폼에 걸쳐 선택되는 버전의 수를 최소화합니다.</p>
<p><code>fewest</code>에서는 uv가 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환되는 이전 버전을 선호하여 각 패키지에 대해 선택되는 버전의 수를 최소화합니다.</p>
<p><code>UV_FORK_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>fewest</code>:  각 패키지에 대해 가장 적은 수의 버전을 선택하도록 최적화합니다. 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환된다면 이전 버전을 선호할 수 있습니다.</li>
<li><code>requires-python</code>:  지원되는 각 Python 버전에 대해 각 패키지의 지원되는 최신 버전을 선택하도록 최적화합니다.</li>
</ul></dd><dt id="uv-add--frozen"><a href="#uv-add--frozen"><code>--frozen</code></a></dt><dd><p>프로젝트를 다시 잠그지 않고 의존성을 추가합니다 [env: UV_FROZEN=]</p>
<p>프로젝트 환경은 동기화되지 않습니다.</p>
</dd><dt id="uv-add--group"><a href="#uv-add--group"><code>--group</code></a> <i>group</i></dt><dd><p>요구 사항을 지정한 의존성 그룹에 추가합니다.</p>
<p>이 요구 사항은 프로젝트의 게시된 메타데이터에 포함되지 않습니다.</p>
</dd><dt id="uv-add--help"><a href="#uv-add--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-add--index"><a href="#uv-add--index"><code>--index</code></a> <i>index</i></dt><dd><p>기본 인덱스에 더해 의존성을 해석할 때 사용할 인덱스입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--default-index</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--index</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p>상대 경로를 인덱스 이름과 구분하려면 Unix에서는 <code>./</code> 또는 <code>../</code>를, Windows에서는 <code>.\\</code>, <code>..\\</code>, <code>./</code> 또는 <code>../</code>를 사용할 수 있습니다.</p>
<p><code>UV_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-add--index-strategy"><a href="#uv-add--index-strategy"><code>--index-strategy</code></a> <i>index-strategy</i></dt><dd><p>여러 인덱스 URL에 대해 해석할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 주어진 패키지를 사용할 수 있는 첫 번째 인덱스에서 멈추고, 해석을 그 첫 번째 인덱스에 있는 것으로 제한합니다(<code>first-index</code>). 이렇게 하면 공격자가 같은 이름의 악성 패키지를 다른 인덱스에 업로드하는 &quot;의존성 혼동(dependency confusion)&quot; 공격을 방지합니다.</p>
<p><code>UV_INDEX_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>first-index</code>:  주어진 패키지 이름에 일치하는 항목을 반환하는 첫 번째 인덱스의 결과만 사용합니다.</li>
<li><code>unsafe-first-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하되, 첫 번째 인덱스의 버전을 모두 소진한 뒤 다음 인덱스로 넘어갑니다.</li>
<li><code>unsafe-best-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하고 발견된 &quot;최선의&quot; 버전을 선호합니다. 패키지 버전이 여러 인덱스에 있으면 첫 번째 인덱스의 항목만 봅니다.</li>
</ul></dd><dt id="uv-add--index-url"><a href="#uv-add--index-url"><code>--index-url</code></a>, <code>-i</code> <i>index-url</i></dt><dd><p>(사용 중단: 대신 <code>--default-index</code>를 사용하세요) Python 패키지 인덱스의 URL입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--extra-index-url</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>UV_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-add--keyring-provider"><a href="#uv-add--keyring-provider"><code>--keyring-provider</code></a> <i>keyring-provider</i></dt><dd><p>인덱스 URL 인증에 <code>keyring</code> 사용을 시도합니다.</p>
<p>현재는 <code>--keyring-provider subprocess</code>만 지원하며, 이는 uv가 <code>keyring</code> CLI를 사용하여 인증을 처리하도록 구성합니다.</p>
<p>기본값은 <code>disabled</code>입니다.</p>
<p><code>UV_KEYRING_PROVIDER</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disabled</code>:  자격 증명 조회에 keyring을 사용하지 않습니다.</li>
<li><code>subprocess</code>:  자격 증명 조회에 <code>keyring</code> 명령을 사용합니다.</li>
</ul></dd><dt id="uv-add--lfs"><a href="#uv-add--lfs"><code>--lfs</code></a></dt><dd><p>Git에서 의존성을 추가할 때 Git LFS를 사용할지 여부입니다.</p>
</dd><dt id="uv-add--link-mode"><a href="#uv-add--link-mode"><code>--link-mode</code></a> <i>link-mode</i></dt><dd><p>전역 캐시에서 패키지를 설치할 때 사용할 방법입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>clone</code>(Copy-on-Write라고도 함)이고, Windows에서는 <code>hardlink</code>입니다.</p>
<p>경고: 심볼릭 링크 링크 모드는 캐시와 대상 환경을 긴밀하게 결합하므로 사용을 권장하지 않습니다. 예를 들어 캐시를 비우면(<code>uv cache clean</code>) 기반이 되는 소스 파일이 제거되어 설치된 모든 패키지가 깨집니다. 심볼릭 링크는 주의해서 사용하세요.</p>
<p><code>UV_LINK_MODE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>clone</code>:  소스의 패키지를 대상으로 클론(즉, copy-on-write)합니다.</li>
<li><code>copy</code>:  소스의 패키지를 대상으로 복사합니다.</li>
<li><code>hardlink</code>:  소스의 패키지를 대상으로 하드 링크합니다.</li>
<li><code>symlink</code>:  소스의 패키지를 대상으로 심볼릭 링크합니다.</li>
</ul></dd><dt id="uv-add--locked"><a href="#uv-add--locked"><code>--locked</code></a></dt><dd><p><code>uv.lock</code>이 변경되지 않은 상태로 유지되는지 확인합니다 [env: UV_LOCKED=]</p>
<p>잠금 파일이 최신 상태여야 합니다. 잠금 파일이 없거나 업데이트해야 하면 uv는 오류와 함께 종료됩니다.</p>
</dd><dt id="uv-add--managed-python"><a href="#uv-add--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-add--marker"><a href="#uv-add--marker"><code>--marker</code></a>, <code>-m</code> <i>marker</i></dt><dd><p>추가하는 모든 패키지에 이 마커를 적용합니다.</p>
</dd><dt id="uv-add--no-binary"><a href="#uv-add--no-binary"><code>--no-binary</code></a></dt><dd><p>미리 빌드된 wheel을 설치하지 않습니다.</p>
<p>주어진 패키지는 소스에서 빌드되어 설치됩니다. 리졸버는 가능한 경우 패키지 메타데이터를 추출하기 위해 여전히 미리 빌드된 wheel을 사용합니다.</p>
<p><code>UV_NO_BINARY</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-add--no-binary-package"><a href="#uv-add--no-binary-package"><code>--no-binary-package</code></a> <i>no-binary-package</i></dt><dd><p>특정 패키지에 대해 미리 빌드된 wheel을 설치하지 않습니다 [env: <code>UV_NO_BINARY_PACKAGE</code>=]</p>
<p>패키지 이름은 환경과 구성의 목록에 추가됩니다. 그 목록과 명령줄에서 앞서 지정한 패키지 이름을 지우려면 <code>:none:</code>을 사용하세요.</p>
</dd><dt id="uv-add--no-build"><a href="#uv-add--no-build"><code>--no-build</code></a></dt><dd><p>소스 배포판을 빌드하지 않습니다.</p>
<p>활성화하면 uv는 이전에 빌드한 소스 배포판의 캐시된 wheel을 재사용하지만, 소스 배포판을 빌드해야 하는 작업은 오류와 함께 종료됩니다. 워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다. 또한 uv는 편집 가능한 요구 사항도 계속 빌드하며, 해당 빌드 백엔드는 임의의 Python 코드를 실행할 수 있습니다.</p>
<p><code>UV_NO_BUILD</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-add--no-build-isolation"><a href="#uv-add--no-build-isolation"><code>--no-build-isolation</code></a></dt><dd><p>소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
<p><code>UV_NO_BUILD_ISOLATION</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-add--no-build-isolation-package"><a href="#uv-add--no-build-isolation-package"><code>--no-build-isolation-package</code></a> <i>no-build-isolation-package</i></dt><dd><p>특정 패키지의 소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 해당 패키지의 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
</dd><dt id="uv-add--no-build-package"><a href="#uv-add--no-build-package"><code>--no-build-package</code></a> <i>no-build-package</i></dt><dd><p>특정 패키지의 소스 배포판을 빌드하지 않습니다 [env: <code>UV_NO_BUILD_PACKAGE</code>=]</p>
<p>워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다.</p>
<p>패키지 이름은 환경과 구성의 목록에 추가됩니다. 그 목록과 명령줄에서 앞서 지정한 패키지 이름을 지우려면 <code>:none:</code>을 사용하세요.</p>
</dd><dt id="uv-add--no-cache"><a href="#uv-add--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-add--no-config"><a href="#uv-add--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-add--no-index"><a href="#uv-add--no-index"><code>--no-index</code></a></dt><dd><p>레지스트리 인덱스(예: PyPI)를 무시하고, 대신 직접 URL 의존성과 <code>--find-links</code>로 제공한 의존성에 의존합니다.</p>
</dd><dt id="uv-add--no-install-local"><a href="#uv-add--no-install-local"><code>--no-install-local</code></a></dt><dd><p>로컬 경로 의존성을 설치하지 않습니다 [env: UV_NO_INSTALL_LOCAL=]</p>
<p>현재 프로젝트, 워크스페이스 멤버 및 기타 로컬(경로 또는 편집 가능) 패키지를 건너뜁니다. 원격/인덱스 의존성만 설치됩니다. Docker 빌드에서 무거운 서드파티 의존성을 먼저 캐시하고 로컬 패키지를 별도 레이어로 두는 데 유용합니다.</p>
<p>반대 옵션인 <code>--only-install-local</code>을 사용하면 모든 원격 의존성을 제외하고 로컬 패키지<em>만</em> 설치할 수 있습니다.</p>
</dd><dt id="uv-add--no-install-package"><a href="#uv-add--no-install-package"><code>--no-install-package</code></a> <i>no-install-package</i></dt><dd><p>주어진 패키지를 설치하지 않습니다.</p>
<p>기본적으로 프로젝트의 모든 의존성이 환경에 설치됩니다. <code>--no-install-package</code> 옵션을 사용하면 특정 패키지를 제외할 수 있습니다. 이로 인해 환경이 깨질 수 있으므로 주의해서 사용해야 합니다.</p>
<p>반대 옵션인 <code>--only-install-package</code>를 사용하면 다른 모든 패키지를 제외하고 지정한 패키지<em>만</em> 설치할 수 있습니다.</p>
</dd><dt id="uv-add--no-install-project"><a href="#uv-add--no-install-project"><code>--no-install-project</code></a></dt><dd><p>현재 프로젝트를 설치하지 않습니다 [env: UV_NO_INSTALL_PROJECT=]</p>
<p>기본적으로 현재 프로젝트는 모든 의존성과 함께 환경에 설치됩니다. <code>--no-install-project</code> 옵션을 사용하면 프로젝트를 제외할 수 있지만, 그 의존성은 여전히 모두 설치됩니다. 의존성과 별도로 프로젝트를 설치하여 레이어 캐싱을 최적화할 수 있는 Docker 이미지 빌드 같은 상황에서 특히 유용합니다.</p>
<p>반대 옵션인 <code>--only-install-project</code>를 사용하면 모든 의존성을 제외하고 프로젝트 자체<em>만</em> 설치할 수 있습니다.</p>
</dd><dt id="uv-add--no-install-workspace"><a href="#uv-add--no-install-workspace"><code>--no-install-workspace</code></a></dt><dd><p>현재 프로젝트를 포함한 워크스페이스 멤버를 설치하지 않습니다 [env: UV_NO_INSTALL_WORKSPACE=]</p>
<p>기본적으로 모든 워크스페이스 멤버와 그 의존성이 환경에 설치됩니다. <code>--no-install-workspace</code> 옵션을 사용하면 의존성은 유지하면서 모든 워크스페이스 멤버를 제외할 수 있습니다. 의존성과 별도로 워크스페이스를 설치하여 레이어 캐싱을 최적화할 수 있는 Docker 이미지 빌드 같은 상황에서 특히 유용합니다.</p>
<p>반대 옵션인 <code>--only-install-workspace</code>를 사용하면 다른 모든 의존성을 제외하고 워크스페이스 멤버<em>만</em> 설치할 수 있습니다.</p>
</dd><dt id="uv-add--no-managed-python"><a href="#uv-add--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-add--no-progress"><a href="#uv-add--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-add--no-python-downloads"><a href="#uv-add--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-add--no-require-build-hashes"><a href="#uv-add--no-require-build-hashes"><code>--no-require-build-hashes</code></a></dt><dd><p>모든 빌드 의존성에 해시를 요구하지는 않습니다.</p>
</dd><dt id="uv-add--no-sources"><a href="#uv-add--no-sources"><code>--no-sources</code></a></dt><dd><p>의존성을 해석할 때 <code>tool.uv.sources</code> 테이블을 무시합니다. 워크스페이스, Git, URL 또는 로컬 경로 소스를 사용하는 대신 표준을 준수하는 게시 가능한 패키지 메타데이터를 기준으로 잠그는 데 사용합니다.</p>
<p><code>UV_NO_SOURCES</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-add--no-sources-package"><a href="#uv-add--no-sources-package"><code>--no-sources-package</code></a> <i>no-sources-package</i></dt><dd><p>지정한 패키지에 대해 <code>tool.uv.sources</code> 테이블의 소스를 사용하지 않습니다 [env: <code>UV_NO_SOURCES_PACKAGE</code>=]</p>
</dd><dt id="uv-add--no-sync"><a href="#uv-add--no-sync"><code>--no-sync</code></a></dt><dd><p>가상 환경을 동기화하지 않습니다 [env: UV_NO_SYNC=]</p>
</dd><dt id="uv-add--no-workspace"><a href="#uv-add--no-workspace"><code>--no-workspace</code></a></dt><dd><p>의존성을 워크스페이스 멤버로 추가하지 않습니다.</p>
<p>기본적으로 워크스페이스 디렉터리 안에 있는 로컬 경로 의존성을 추가하면 uv는 이를 워크스페이스 멤버로 추가합니다. 대신 패키지를 직접 경로 의존성으로 추가하려면 <code>--no-workspace</code>를 전달하세요.</p>
</dd><dt id="uv-add--offline"><a href="#uv-add--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-add--optional"><a href="#uv-add--optional"><code>--optional</code></a> <i>optional</i></dt><dd><p>요구 사항을 지정한 extra에 해당하는 패키지의 선택적 의존성에 추가합니다.</p>
<p>그런 다음 프로젝트를 설치할 때 <code>--extra</code> 플래그로 그룹을 활성화할 수 있습니다.</p>
<p>이 요구 사항의 선택적 extra를 활성화하려면 대신 <code>--extra</code>를 참고하세요.</p>
</dd><dt id="uv-add--package"><a href="#uv-add--package"><code>--package</code></a> <i>package</i></dt><dd><p>워크스페이스의 특정 패키지에 의존성을 추가합니다.</p>
</dd><dt id="uv-add--prerelease"><a href="#uv-add--prerelease"><code>--prerelease</code></a> <i>prerelease</i></dt><dd><p>사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 안정 버전 후보를 선호하며, 활성 제약 조건을 충족하는 모든 안정 버전 후보가 거부된 뒤에만 사전 릴리스로 대체합니다(<code>if-necessary</code>).</p>
<p><code>UV_PRERELEASE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disallow</code>:  모든 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>allow</code>:  모든 사전 릴리스 버전을 허용합니다.</li>
<li><code>if-necessary</code>:  안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다.</li>
<li><code>explicit</code>:  명시적인 사전 릴리스 지정자가 있는 직접 관리하는(first-party) 패키지에 대해 안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다. 다른 모든 패키지에는 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>if-necessary-or-explicit</code>:  <code>if-necessary</code>의 사용 중단된 별칭입니다.</li>
</ul></dd><dt id="uv-add--prerelease-package"><a href="#uv-add--prerelease-package"><code>--prerelease-package</code></a> <i>prerelease-package</i></dt><dd><p>특정 패키지의 사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p><code>PACKAGE=MODE</code> 형식의 패키지와 모드 쌍을 받습니다. 여기서 <code>MODE</code>는 <code>--prerelease</code>가 받는 모든 값입니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-add--project"><a href="#uv-add--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-add--python"><a href="#uv-add--python"><code>--python</code></a>, <code>-p</code> <i>python</i></dt><dd><p>해석과 동기화에 사용할 Python 인터프리터입니다.</p>
<p>Python 검색과 지원되는 요청 형식에 대한 자세한 내용은 <a href="#uv-python">uv python</a>을 참고하세요.</p>
<p><code>UV_PYTHON</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-add--quiet"><a href="#uv-add--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-add--raw"><a href="#uv-add--raw"><code>--raw</code></a>, <code>--raw-sources</code></dt><dd><p>의존성을 제공된 그대로 추가합니다.</p>
<p>기본적으로 uv는 <code>tool.uv.sources</code> 섹션을 사용하여 Git, 로컬, 편집 가능, 직접 URL 요구 사항의 소스 정보를 기록합니다. <code>--raw</code>를 지정하면 uv는 소스 요구 사항을 <code>tool.uv.sources</code>가 아니라 <code>project.dependencies</code>에 추가합니다.</p>
<p>또한 기본적으로 uv는 의존성에 <code>foo&gt;=1.0.0</code>과 같은 범위를 추가합니다. <code>--raw</code>를 지정하면 uv는 범위 없이 의존성을 추가합니다.</p>
</dd><dt id="uv-add--refresh"><a href="#uv-add--refresh"><code>--refresh</code></a></dt><dd><p>캐시된 모든 데이터를 새로 고칩니다.</p>
</dd><dt id="uv-add--refresh-package"><a href="#uv-add--refresh-package"><code>--refresh-package</code></a> <i>refresh-package</i></dt><dd><p>특정 패키지의 캐시된 데이터를 새로 고칩니다.</p>
</dd><dt id="uv-add--reinstall"><a href="#uv-add--reinstall"><code>--reinstall</code></a>, <code>--force-reinstall</code></dt><dd><p>이미 설치되어 있는지와 관계없이 모든 패키지를 다시 설치합니다. <code>--refresh</code>를 함께 적용합니다.</p>
</dd><dt id="uv-add--reinstall-package"><a href="#uv-add--reinstall-package"><code>--reinstall-package</code></a> <i>reinstall-package</i></dt><dd><p>이미 설치되어 있는지와 관계없이 특정 패키지를 다시 설치합니다. <code>--refresh-package</code>를 함께 적용합니다.</p>
</dd><dt id="uv-add--require-build-hashes"><a href="#uv-add--require-build-hashes"><code>--require-build-hashes</code></a></dt><dd><p>모든 빌드 의존성에 해시를 요구합니다.</p>
<p>해시는 <code>tool.uv.build-constraint-dependencies</code> 또는 <code>build-system.requires</code>의 URL 프래그먼트(예: <code>#sha256=...</code>)로 제공할 수 있습니다. 런타임 의존성에는 해시를 요구하지 않습니다.</p>
<p>이 옵션은 <code>--require-hashes</code>와 별개입니다. 그 옵션은 <code>uv pip</code> 설치에서는 런타임 요구 사항에 적용되고, <code>uv build</code>에서는 명령줄 빌드 제약 조건에 적용됩니다.</p>
<p>번들로 포함된 <code>uv_build</code> 백엔드는 uv 실행 파일의 일부이므로 uv가 이를 사용할 때는 해시가 필요하지 않습니다. 빌드 격리를 비활성화하면 빌드 의존성이 이미 설치되어 있어야 하며 그 해시는 확인하지 않습니다.</p>
</dd><dt id="uv-add--requirements"><a href="#uv-add--requirements"><code>--requirements</code></a>, <code>--requirement</code>, <code>-r</code> <i>requirements</i></dt><dd><p>주어진 파일에 나열된 패키지를 추가합니다.</p>
<p>지원되는 형식은 <code>requirements.txt</code>, 인라인 메타데이터가 있는 <code>.py</code> 파일, <code>pylock.toml</code>, <code>pyproject.toml</code>, <code>setup.py</code>, <code>setup.cfg</code>입니다.</p>
</dd><dt id="uv-add--resolution"><a href="#uv-add--resolution"><code>--resolution</code></a> <i>resolution</i></dt><dd><p>주어진 패키지 요구 사항에 대해 호환되는 여러 버전 중에서 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 각 패키지의 호환되는 최신 버전을 사용합니다(<code>highest</code>).</p>
<p><code>UV_RESOLUTION</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>highest</code>:  각 패키지의 호환되는 가장 높은 버전으로 해석합니다.</li>
<li><code>lowest</code>:  각 패키지의 호환되는 가장 낮은 버전으로 해석합니다.</li>
<li><code>lowest-direct</code>:  직접 의존성은 호환되는 가장 낮은 버전으로, 전이 의존성은 호환되는 가장 높은 버전으로 해석합니다.</li>
</ul></dd><dt id="uv-add--rev"><a href="#uv-add--rev"><code>--rev</code></a> <i>rev</i></dt><dd><p>Git에서 의존성을 추가할 때 사용할 커밋입니다.</p>
</dd><dt id="uv-add--script"><a href="#uv-add--script"><code>--script</code></a> <i>script</i></dt><dd><p>의존성을 프로젝트가 아니라 지정한 Python 스크립트에 추가합니다.</p>
<p>지정하면 uv는 PEP 723에 따라 스크립트의 인라인 메타데이터 테이블에 의존성을 추가합니다. 그러한 인라인 메타데이터 테이블이 없으면 새로 만들어 스크립트에 추가합니다. <code>uv run</code>으로 실행하면 uv는 모든 인라인 의존성이 설치된 임시 환경을 스크립트용으로 만듭니다.</p>
</dd><dt id="uv-add--system-certs"><a href="#uv-add--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-add--tag"><a href="#uv-add--tag"><code>--tag</code></a> <i>tag</i></dt><dd><p>Git에서 의존성을 추가할 때 사용할 태그입니다.</p>
</dd><dt id="uv-add--tls-ca-store"><a href="#uv-add--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-add--upgrade"><a href="#uv-add--upgrade"><code>--upgrade</code></a>, <code>-U</code></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 패키지 업그레이드를 허용합니다. <code>--refresh</code>를 함께 적용합니다.</p>
</dd><dt id="uv-add--upgrade-group"><a href="#uv-add--upgrade-group"><code>--upgrade-group</code></a> <i>upgrade-group</i></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 의존성 그룹에 있는 모든 패키지의 업그레이드를 허용합니다.</p>
</dd><dt id="uv-add--upgrade-package"><a href="#uv-add--upgrade-package"><code>--upgrade-package</code></a>, <code>-P</code> <i>upgrade-package</i></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 특정 패키지의 업그레이드를 허용합니다. <code>--refresh-package</code>를 함께 적용합니다.</p>
</dd><dt id="uv-add--verbose"><a href="#uv-add--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd><dt id="uv-add--workspace"><a href="#uv-add--workspace"><code>--workspace</code></a></dt><dd><p>의존성을 워크스페이스 멤버로 추가합니다.</p>
<p>기본적으로 uv는 워크스페이스 디렉터리 안에 있는 경로 의존성을 워크스페이스 멤버로 추가합니다. 경로 의존성과 함께 사용하면 패키지가 루트 <code>pyproject.toml</code> 파일에 있는 워크스페이스의 <code>members</code> 목록에 추가됩니다.</p>
</dd></dl>

## uv remove

프로젝트에서 의존성을 제거합니다.

의존성은 프로젝트의 `pyproject.toml` 파일에서 제거됩니다.

주어진 의존성에 대해 여러 항목이 있으면(즉, 각각 마커가 다르면) 모든 항목이 제거됩니다.

제거된 의존성을 반영하도록 잠금 파일과 프로젝트 환경이 업데이트됩니다. 잠금 파일 업데이트를 건너뛰려면 `--frozen`을 사용하세요. 환경 업데이트를 건너뛰려면 `--no-sync`를 사용하세요.

요청한 의존성 중 하나라도 프로젝트에 없으면 uv는 오류와 함께 종료됩니다.

패키지를 환경에 수동으로 설치한 경우(즉, `uv pip install` 사용) `uv remove`로 제거되지 않습니다.

uv는 현재 디렉터리나 상위 디렉터리에서 프로젝트를 검색합니다. 프로젝트를 찾을 수 없으면 uv는 오류와 함께 종료됩니다.

<h3 class="cli-reference">사용법</h3>

```
uv remove [OPTIONS] <PACKAGES>...
```

<h3 class="cli-reference">인수</h3>

<dl class="cli-reference"><dt id="uv-remove--packages"><a href="#uv-remove--packages"><code>PACKAGES</code></a></dt><dd><p>제거할 의존성의 이름입니다(예: <code>ruff</code>)</p>
</dd></dl>

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-remove--active"><a href="#uv-remove--active"><code>--active</code></a></dt><dd><p>프로젝트의 가상 환경보다 활성 가상 환경을 선호합니다.</p>
<p>프로젝트 가상 환경이 활성화되어 있거나 활성화된 가상 환경이 없으면 효과가 없습니다.</p>
</dd><dt id="uv-remove--allow-insecure-host"><a href="#uv-remove--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-remove--cache-dir"><a href="#uv-remove--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-remove--color"><a href="#uv-remove--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-remove--compile-bytecode"><a href="#uv-remove--compile-bytecode"><code>--compile-bytecode</code></a>, <code>--compile</code></dt><dd><p>설치 후 Python 파일을 바이트코드로 컴파일합니다.</p>
<p>기본적으로 uv는 Python(<code>.py</code>) 파일을 바이트코드(<code>__pycache__/*.pyc</code>)로 컴파일하지 않으며, 대신 모듈을 처음 임포트할 때 지연 방식으로 컴파일이 수행됩니다. CLI 애플리케이션이나 Docker 컨테이너처럼 시작 시간이 중요한 사용 사례에서는 이 옵션을 활성화하여 설치 시간이 길어지는 대신 시작 시간을 줄일 수 있습니다.</p>
<p>활성화하면 설치 작업(예: <code>uv pip install</code>)은 설치되거나 다시 설치된 Python 파일을 컴파일합니다. 동기화 작업을 수행하는 명령(예: <code>uv sync</code> 또는 <code>uv run</code>)은 수정되지 않는 패키지를 포함하여 site-packages 디렉터리 전체를 처리합니다.</p>
<p><code>UV_COMPILE_BYTECODE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-remove--config-file"><a href="#uv-remove--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-remove--config-setting"><a href="#uv-remove--config-setting"><code>--config-setting</code></a>, <code>--config-settings</code>, <code>-C</code> <i>config-setting</i></dt><dd><p>PEP 517 빌드 백엔드에 전달할 설정으로, <code>KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-remove--config-settings-package"><a href="#uv-remove--config-settings-package"><code>--config-settings-package</code></a>, <code>--config-settings-package</code> <i>config-settings-package</i></dt><dd><p>특정 패키지의 PEP 517 빌드 백엔드에 전달할 설정으로, <code>PACKAGE:KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-remove--default-index"><a href="#uv-remove--default-index"><code>--default-index</code></a> <i>default-index</i></dt><dd><p>기본 패키지 인덱스입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--index</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p><code>UV_DEFAULT_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-remove--dev"><a href="#uv-remove--dev"><code>--dev</code></a></dt><dd><p>개발 의존성 그룹에서 패키지를 제거합니다 [env: UV_DEV=]</p>
<p>이 옵션은 <code>--group dev</code>의 별칭입니다.</p>
</dd><dt id="uv-remove--directory"><a href="#uv-remove--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-remove--exclude-newer"><a href="#uv-remove--exclude-newer"><code>--exclude-newer</code></a> <i>exclude-newer</i></dt><dd><p>후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p>날짜는 패키지 버전의 릴리스 날짜가 아니라 각 개별 배포 아티팩트의 업로드 시각(즉, 각 파일이 패키지 인덱스에 업로드된 시각)과 비교합니다.</p>
<p>RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)을 받습니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p><code>exclude-newer</code>를 비활성화하려면 <code>false</code>를 사용하세요.</p>
<p><code>UV_EXCLUDE_NEWER</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-remove--exclude-newer-package"><a href="#uv-remove--exclude-newer-package"><code>--exclude-newer-package</code></a> <i>exclude-newer-package</i></dt><dd><p>특정 패키지에 대해 후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p><code>PACKAGE=DATE</code> 형식의 패키지와 날짜 쌍을 받습니다. 여기서 <code>DATE</code>는 RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)입니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-remove--extra-index-url"><a href="#uv-remove--extra-index-url"><code>--extra-index-url</code></a> <i>extra-index-url</i></dt><dd><p>(사용 중단: 대신 <code>--index</code>를 사용하세요) <code>--index-url</code>에 더해 사용할 추가 패키지 인덱스 URL입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--index-url</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--extra-index-url</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>UV_EXTRA_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-remove--find-links"><a href="#uv-remove--find-links"><code>--find-links</code></a>, <code>-f</code> <i>find-links</i></dt><dd><p>레지스트리 인덱스에서 찾은 배포판 외에 후보 배포판을 검색할 위치입니다.</p>
<p>경로인 경우 대상은 최상위 수준에 wheel 파일(<code>.whl</code>) 또는 소스 배포판(예: <code>.tar.gz</code> 또는 <code>.zip</code>) 형태의 패키지를 포함하는 디렉터리여야 합니다.</p>
<p>URL인 경우 페이지는 위에서 설명한 형식을 따르는 패키지 파일 링크의 단순 목록을 포함해야 합니다.</p>
<p><code>UV_FIND_LINKS</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-remove--fork-strategy"><a href="#uv-remove--fork-strategy"><code>--fork-strategy</code></a> <i>fork-strategy</i></dt><dd><p>Python 버전과 플랫폼에 걸쳐 주어진 패키지의 여러 버전을 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 지원되는 각 Python 버전(<code>requires-python</code>)에 대해 각 패키지의 최신 버전을 선택하도록 최적화하면서, 플랫폼에 걸쳐 선택되는 버전의 수를 최소화합니다.</p>
<p><code>fewest</code>에서는 uv가 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환되는 이전 버전을 선호하여 각 패키지에 대해 선택되는 버전의 수를 최소화합니다.</p>
<p><code>UV_FORK_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>fewest</code>:  각 패키지에 대해 가장 적은 수의 버전을 선택하도록 최적화합니다. 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환된다면 이전 버전을 선호할 수 있습니다.</li>
<li><code>requires-python</code>:  지원되는 각 Python 버전에 대해 각 패키지의 지원되는 최신 버전을 선택하도록 최적화합니다.</li>
</ul></dd><dt id="uv-remove--frozen"><a href="#uv-remove--frozen"><code>--frozen</code></a></dt><dd><p>프로젝트를 다시 잠그지 않고 의존성을 제거합니다 [env: UV_FROZEN=]</p>
<p>프로젝트 환경은 동기화되지 않습니다.</p>
</dd><dt id="uv-remove--group"><a href="#uv-remove--group"><code>--group</code></a> <i>group</i></dt><dd><p>지정한 의존성 그룹에서 패키지를 제거합니다.</p>
</dd><dt id="uv-remove--help"><a href="#uv-remove--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-remove--index"><a href="#uv-remove--index"><code>--index</code></a> <i>index</i></dt><dd><p>기본 인덱스에 더해 의존성을 해석할 때 사용할 인덱스입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--default-index</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--index</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p>상대 경로를 인덱스 이름과 구분하려면 Unix에서는 <code>./</code> 또는 <code>../</code>를, Windows에서는 <code>.\\</code>, <code>..\\</code>, <code>./</code> 또는 <code>../</code>를 사용할 수 있습니다.</p>
<p><code>UV_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-remove--index-strategy"><a href="#uv-remove--index-strategy"><code>--index-strategy</code></a> <i>index-strategy</i></dt><dd><p>여러 인덱스 URL에 대해 해석할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 주어진 패키지를 사용할 수 있는 첫 번째 인덱스에서 멈추고, 해석을 그 첫 번째 인덱스에 있는 것으로 제한합니다(<code>first-index</code>). 이렇게 하면 공격자가 같은 이름의 악성 패키지를 다른 인덱스에 업로드하는 &quot;의존성 혼동(dependency confusion)&quot; 공격을 방지합니다.</p>
<p><code>UV_INDEX_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>first-index</code>:  주어진 패키지 이름에 일치하는 항목을 반환하는 첫 번째 인덱스의 결과만 사용합니다.</li>
<li><code>unsafe-first-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하되, 첫 번째 인덱스의 버전을 모두 소진한 뒤 다음 인덱스로 넘어갑니다.</li>
<li><code>unsafe-best-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하고 발견된 &quot;최선의&quot; 버전을 선호합니다. 패키지 버전이 여러 인덱스에 있으면 첫 번째 인덱스의 항목만 봅니다.</li>
</ul></dd><dt id="uv-remove--index-url"><a href="#uv-remove--index-url"><code>--index-url</code></a>, <code>-i</code> <i>index-url</i></dt><dd><p>(사용 중단: 대신 <code>--default-index</code>를 사용하세요) Python 패키지 인덱스의 URL입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--extra-index-url</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>UV_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-remove--keyring-provider"><a href="#uv-remove--keyring-provider"><code>--keyring-provider</code></a> <i>keyring-provider</i></dt><dd><p>인덱스 URL 인증에 <code>keyring</code> 사용을 시도합니다.</p>
<p>현재는 <code>--keyring-provider subprocess</code>만 지원하며, 이는 uv가 <code>keyring</code> CLI를 사용하여 인증을 처리하도록 구성합니다.</p>
<p>기본값은 <code>disabled</code>입니다.</p>
<p><code>UV_KEYRING_PROVIDER</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disabled</code>:  자격 증명 조회에 keyring을 사용하지 않습니다.</li>
<li><code>subprocess</code>:  자격 증명 조회에 <code>keyring</code> 명령을 사용합니다.</li>
</ul></dd><dt id="uv-remove--link-mode"><a href="#uv-remove--link-mode"><code>--link-mode</code></a> <i>link-mode</i></dt><dd><p>전역 캐시에서 패키지를 설치할 때 사용할 방법입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>clone</code>(Copy-on-Write라고도 함)이고, Windows에서는 <code>hardlink</code>입니다.</p>
<p>경고: 심볼릭 링크 링크 모드는 캐시와 대상 환경을 긴밀하게 결합하므로 사용을 권장하지 않습니다. 예를 들어 캐시를 비우면(<code>uv cache clean</code>) 기반이 되는 소스 파일이 제거되어 설치된 모든 패키지가 깨집니다. 심볼릭 링크는 주의해서 사용하세요.</p>
<p><code>UV_LINK_MODE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>clone</code>:  소스의 패키지를 대상으로 클론(즉, copy-on-write)합니다.</li>
<li><code>copy</code>:  소스의 패키지를 대상으로 복사합니다.</li>
<li><code>hardlink</code>:  소스의 패키지를 대상으로 하드 링크합니다.</li>
<li><code>symlink</code>:  소스의 패키지를 대상으로 심볼릭 링크합니다.</li>
</ul></dd><dt id="uv-remove--locked"><a href="#uv-remove--locked"><code>--locked</code></a></dt><dd><p><code>uv.lock</code>이 변경되지 않은 상태로 유지되는지 확인합니다 [env: UV_LOCKED=]</p>
<p>잠금 파일이 최신 상태여야 합니다. 잠금 파일이 없거나 업데이트해야 하면 uv는 오류와 함께 종료됩니다.</p>
</dd><dt id="uv-remove--managed-python"><a href="#uv-remove--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-remove--no-binary"><a href="#uv-remove--no-binary"><code>--no-binary</code></a></dt><dd><p>미리 빌드된 wheel을 설치하지 않습니다.</p>
<p>주어진 패키지는 소스에서 빌드되어 설치됩니다. 리졸버는 가능한 경우 패키지 메타데이터를 추출하기 위해 여전히 미리 빌드된 wheel을 사용합니다.</p>
<p><code>UV_NO_BINARY</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-remove--no-binary-package"><a href="#uv-remove--no-binary-package"><code>--no-binary-package</code></a> <i>no-binary-package</i></dt><dd><p>특정 패키지에 대해 미리 빌드된 wheel을 설치하지 않습니다 [env: <code>UV_NO_BINARY_PACKAGE</code>=]</p>
<p>패키지 이름은 환경과 구성의 목록에 추가됩니다. 그 목록과 명령줄에서 앞서 지정한 패키지 이름을 지우려면 <code>:none:</code>을 사용하세요.</p>
</dd><dt id="uv-remove--no-build"><a href="#uv-remove--no-build"><code>--no-build</code></a></dt><dd><p>소스 배포판을 빌드하지 않습니다.</p>
<p>활성화하면 uv는 이전에 빌드한 소스 배포판의 캐시된 wheel을 재사용하지만, 소스 배포판을 빌드해야 하는 작업은 오류와 함께 종료됩니다. 워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다. 또한 uv는 편집 가능한 요구 사항도 계속 빌드하며, 해당 빌드 백엔드는 임의의 Python 코드를 실행할 수 있습니다.</p>
<p><code>UV_NO_BUILD</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-remove--no-build-isolation"><a href="#uv-remove--no-build-isolation"><code>--no-build-isolation</code></a></dt><dd><p>소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
<p><code>UV_NO_BUILD_ISOLATION</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-remove--no-build-isolation-package"><a href="#uv-remove--no-build-isolation-package"><code>--no-build-isolation-package</code></a> <i>no-build-isolation-package</i></dt><dd><p>특정 패키지의 소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 해당 패키지의 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
</dd><dt id="uv-remove--no-build-package"><a href="#uv-remove--no-build-package"><code>--no-build-package</code></a> <i>no-build-package</i></dt><dd><p>특정 패키지의 소스 배포판을 빌드하지 않습니다 [env: <code>UV_NO_BUILD_PACKAGE</code>=]</p>
<p>워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다.</p>
<p>패키지 이름은 환경과 구성의 목록에 추가됩니다. 그 목록과 명령줄에서 앞서 지정한 패키지 이름을 지우려면 <code>:none:</code>을 사용하세요.</p>
</dd><dt id="uv-remove--no-cache"><a href="#uv-remove--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-remove--no-config"><a href="#uv-remove--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-remove--no-index"><a href="#uv-remove--no-index"><code>--no-index</code></a></dt><dd><p>레지스트리 인덱스(예: PyPI)를 무시하고, 대신 직접 URL 의존성과 <code>--find-links</code>로 제공한 의존성에 의존합니다.</p>
</dd><dt id="uv-remove--no-managed-python"><a href="#uv-remove--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-remove--no-progress"><a href="#uv-remove--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-remove--no-python-downloads"><a href="#uv-remove--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-remove--no-require-build-hashes"><a href="#uv-remove--no-require-build-hashes"><code>--no-require-build-hashes</code></a></dt><dd><p>모든 빌드 의존성에 해시를 요구하지는 않습니다.</p>
</dd><dt id="uv-remove--no-sources"><a href="#uv-remove--no-sources"><code>--no-sources</code></a></dt><dd><p>의존성을 해석할 때 <code>tool.uv.sources</code> 테이블을 무시합니다. 워크스페이스, Git, URL 또는 로컬 경로 소스를 사용하는 대신 표준을 준수하는 게시 가능한 패키지 메타데이터를 기준으로 잠그는 데 사용합니다.</p>
<p><code>UV_NO_SOURCES</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-remove--no-sources-package"><a href="#uv-remove--no-sources-package"><code>--no-sources-package</code></a> <i>no-sources-package</i></dt><dd><p>지정한 패키지에 대해 <code>tool.uv.sources</code> 테이블의 소스를 사용하지 않습니다 [env: <code>UV_NO_SOURCES_PACKAGE</code>=]</p>
</dd><dt id="uv-remove--no-sync"><a href="#uv-remove--no-sync"><code>--no-sync</code></a></dt><dd><p>프로젝트를 다시 잠근 뒤 가상 환경을 동기화하지 않습니다 [env: UV_NO_SYNC=]</p>
</dd><dt id="uv-remove--offline"><a href="#uv-remove--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-remove--optional"><a href="#uv-remove--optional"><code>--optional</code></a> <i>optional</i></dt><dd><p>지정한 extra에 해당하는 프로젝트의 선택적 의존성에서 패키지를 제거합니다.</p>
</dd><dt id="uv-remove--package"><a href="#uv-remove--package"><code>--package</code></a> <i>package</i></dt><dd><p>워크스페이스의 특정 패키지에서 의존성을 제거합니다.</p>
</dd><dt id="uv-remove--prerelease"><a href="#uv-remove--prerelease"><code>--prerelease</code></a> <i>prerelease</i></dt><dd><p>사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 안정 버전 후보를 선호하며, 활성 제약 조건을 충족하는 모든 안정 버전 후보가 거부된 뒤에만 사전 릴리스로 대체합니다(<code>if-necessary</code>).</p>
<p><code>UV_PRERELEASE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disallow</code>:  모든 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>allow</code>:  모든 사전 릴리스 버전을 허용합니다.</li>
<li><code>if-necessary</code>:  안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다.</li>
<li><code>explicit</code>:  명시적인 사전 릴리스 지정자가 있는 직접 관리하는(first-party) 패키지에 대해 안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다. 다른 모든 패키지에는 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>if-necessary-or-explicit</code>:  <code>if-necessary</code>의 사용 중단된 별칭입니다.</li>
</ul></dd><dt id="uv-remove--prerelease-package"><a href="#uv-remove--prerelease-package"><code>--prerelease-package</code></a> <i>prerelease-package</i></dt><dd><p>특정 패키지의 사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p><code>PACKAGE=MODE</code> 형식의 패키지와 모드 쌍을 받습니다. 여기서 <code>MODE</code>는 <code>--prerelease</code>가 받는 모든 값입니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-remove--project"><a href="#uv-remove--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-remove--python"><a href="#uv-remove--python"><code>--python</code></a>, <code>-p</code> <i>python</i></dt><dd><p>해석과 동기화에 사용할 Python 인터프리터입니다.</p>
<p>Python 검색과 지원되는 요청 형식에 대한 자세한 내용은 <a href="#uv-python">uv python</a>을 참고하세요.</p>
<p><code>UV_PYTHON</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-remove--quiet"><a href="#uv-remove--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-remove--refresh"><a href="#uv-remove--refresh"><code>--refresh</code></a></dt><dd><p>캐시된 모든 데이터를 새로 고칩니다.</p>
</dd><dt id="uv-remove--refresh-package"><a href="#uv-remove--refresh-package"><code>--refresh-package</code></a> <i>refresh-package</i></dt><dd><p>특정 패키지의 캐시된 데이터를 새로 고칩니다.</p>
</dd><dt id="uv-remove--reinstall"><a href="#uv-remove--reinstall"><code>--reinstall</code></a>, <code>--force-reinstall</code></dt><dd><p>이미 설치되어 있는지와 관계없이 모든 패키지를 다시 설치합니다. <code>--refresh</code>를 함께 적용합니다.</p>
</dd><dt id="uv-remove--reinstall-package"><a href="#uv-remove--reinstall-package"><code>--reinstall-package</code></a> <i>reinstall-package</i></dt><dd><p>이미 설치되어 있는지와 관계없이 특정 패키지를 다시 설치합니다. <code>--refresh-package</code>를 함께 적용합니다.</p>
</dd><dt id="uv-remove--require-build-hashes"><a href="#uv-remove--require-build-hashes"><code>--require-build-hashes</code></a></dt><dd><p>모든 빌드 의존성에 해시를 요구합니다.</p>
<p>해시는 <code>tool.uv.build-constraint-dependencies</code> 또는 <code>build-system.requires</code>의 URL 프래그먼트(예: <code>#sha256=...</code>)로 제공할 수 있습니다. 런타임 의존성에는 해시를 요구하지 않습니다.</p>
<p>이 옵션은 <code>--require-hashes</code>와 별개입니다. 그 옵션은 <code>uv pip</code> 설치에서는 런타임 요구 사항에 적용되고, <code>uv build</code>에서는 명령줄 빌드 제약 조건에 적용됩니다.</p>
<p>번들로 포함된 <code>uv_build</code> 백엔드는 uv 실행 파일의 일부이므로 uv가 이를 사용할 때는 해시가 필요하지 않습니다. 빌드 격리를 비활성화하면 빌드 의존성이 이미 설치되어 있어야 하며 그 해시는 확인하지 않습니다.</p>
</dd><dt id="uv-remove--resolution"><a href="#uv-remove--resolution"><code>--resolution</code></a> <i>resolution</i></dt><dd><p>주어진 패키지 요구 사항에 대해 호환되는 여러 버전 중에서 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 각 패키지의 호환되는 최신 버전을 사용합니다(<code>highest</code>).</p>
<p><code>UV_RESOLUTION</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>highest</code>:  각 패키지의 호환되는 가장 높은 버전으로 해석합니다.</li>
<li><code>lowest</code>:  각 패키지의 호환되는 가장 낮은 버전으로 해석합니다.</li>
<li><code>lowest-direct</code>:  직접 의존성은 호환되는 가장 낮은 버전으로, 전이 의존성은 호환되는 가장 높은 버전으로 해석합니다.</li>
</ul></dd><dt id="uv-remove--script"><a href="#uv-remove--script"><code>--script</code></a> <i>script</i></dt><dd><p>의존성을 프로젝트가 아니라 지정한 Python 스크립트에서 제거합니다.</p>
<p>지정하면 uv는 PEP 723에 따라 스크립트의 인라인 메타데이터 테이블에서 의존성을 제거합니다.</p>
</dd><dt id="uv-remove--system-certs"><a href="#uv-remove--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-remove--tls-ca-store"><a href="#uv-remove--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-remove--upgrade"><a href="#uv-remove--upgrade"><code>--upgrade</code></a>, <code>-U</code></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 패키지 업그레이드를 허용합니다. <code>--refresh</code>를 함께 적용합니다.</p>
</dd><dt id="uv-remove--upgrade-group"><a href="#uv-remove--upgrade-group"><code>--upgrade-group</code></a> <i>upgrade-group</i></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 의존성 그룹에 있는 모든 패키지의 업그레이드를 허용합니다.</p>
</dd><dt id="uv-remove--upgrade-package"><a href="#uv-remove--upgrade-package"><code>--upgrade-package</code></a>, <code>-P</code> <i>upgrade-package</i></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 특정 패키지의 업그레이드를 허용합니다. <code>--refresh-package</code>를 함께 적용합니다.</p>
</dd><dt id="uv-remove--verbose"><a href="#uv-remove--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

## uv version

프로젝트의 버전을 읽거나 업데이트합니다.

<h3 class="cli-reference">사용법</h3>

```
uv version [OPTIONS] [VALUE]
```

<h3 class="cli-reference">인수</h3>

<dl class="cli-reference"><dt id="uv-version--value"><a href="#uv-version--value"><code>VALUE</code></a></dt><dd><p>프로젝트 버전을 이 값으로 설정합니다.</p>
<p>대신 유의적 버전 구성 요소를 사용하여 프로젝트를 업데이트하려면 <code>--bump</code>를 사용하세요.</p>
</dd></dl>

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-version--active"><a href="#uv-version--active"><code>--active</code></a></dt><dd><p>프로젝트의 가상 환경보다 활성 가상 환경을 선호합니다.</p>
<p>프로젝트 가상 환경이 활성화되어 있거나 활성화된 가상 환경이 없으면 효과가 없습니다.</p>
</dd><dt id="uv-version--allow-insecure-host"><a href="#uv-version--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-version--bump"><a href="#uv-version--bump"><code>--bump</code></a> <i>bump[=value]</i></dt><dd><p>주어진 의미에 따라 프로젝트 버전을 업데이트합니다.</p>
<p>이 플래그는 여러 번 전달할 수 있습니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>major</code>:  메이저 버전을 올립니다(예: 1.2.3 =&gt; 2.0.0)</li>
<li><code>minor</code>:  마이너 버전을 올립니다(예: 1.2.3 =&gt; 1.3.0)</li>
<li><code>patch</code>:  패치 버전을 올립니다(예: 1.2.3 =&gt; 1.2.4)</li>
<li><code>stable</code>:  사전 릴리스에서 안정 버전으로 이동합니다(예: 1.2.3b4.post5.dev6 =&gt; 1.2.3)</li>
<li><code>alpha</code>:  알파 버전을 올립니다(예: 1.2.3a4 =&gt; 1.2.3a5)</li>
<li><code>beta</code>:  베타 버전을 올립니다(예: 1.2.3b4 =&gt; 1.2.3b5)</li>
<li><code>rc</code>:  rc 버전을 올립니다(예: 1.2.3rc4 =&gt; 1.2.3rc5)</li>
<li><code>post</code>:  post 버전을 올립니다(예: 1.2.3.post5 =&gt; 1.2.3.post6)</li>
<li><code>dev</code>:  dev 버전을 올립니다(예: 1.2.3a4.dev6 =&gt; 1.2.3.dev7)</li>
</ul></dd><dt id="uv-version--cache-dir"><a href="#uv-version--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-version--color"><a href="#uv-version--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-version--compile-bytecode"><a href="#uv-version--compile-bytecode"><code>--compile-bytecode</code></a>, <code>--compile</code></dt><dd><p>설치 후 Python 파일을 바이트코드로 컴파일합니다.</p>
<p>기본적으로 uv는 Python(<code>.py</code>) 파일을 바이트코드(<code>__pycache__/*.pyc</code>)로 컴파일하지 않으며, 대신 모듈을 처음 임포트할 때 지연 방식으로 컴파일이 수행됩니다. CLI 애플리케이션이나 Docker 컨테이너처럼 시작 시간이 중요한 사용 사례에서는 이 옵션을 활성화하여 설치 시간이 길어지는 대신 시작 시간을 줄일 수 있습니다.</p>
<p>활성화하면 설치 작업(예: <code>uv pip install</code>)은 설치되거나 다시 설치된 Python 파일을 컴파일합니다. 동기화 작업을 수행하는 명령(예: <code>uv sync</code> 또는 <code>uv run</code>)은 수정되지 않는 패키지를 포함하여 site-packages 디렉터리 전체를 처리합니다.</p>
<p><code>UV_COMPILE_BYTECODE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-version--config-file"><a href="#uv-version--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-version--config-setting"><a href="#uv-version--config-setting"><code>--config-setting</code></a>, <code>--config-settings</code>, <code>-C</code> <i>config-setting</i></dt><dd><p>PEP 517 빌드 백엔드에 전달할 설정으로, <code>KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-version--config-settings-package"><a href="#uv-version--config-settings-package"><code>--config-settings-package</code></a>, <code>--config-settings-package</code> <i>config-settings-package</i></dt><dd><p>특정 패키지의 PEP 517 빌드 백엔드에 전달할 설정으로, <code>PACKAGE:KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-version--default-index"><a href="#uv-version--default-index"><code>--default-index</code></a> <i>default-index</i></dt><dd><p>기본 패키지 인덱스입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--index</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p><code>UV_DEFAULT_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-version--directory"><a href="#uv-version--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-version--dry-run"><a href="#uv-version--dry-run"><code>--dry-run</code></a></dt><dd><p><code>pyproject.toml</code>에 새 버전을 쓰지 않습니다.</p>
<p>대신 버전을 표시합니다.</p>
</dd><dt id="uv-version--exclude-newer"><a href="#uv-version--exclude-newer"><code>--exclude-newer</code></a> <i>exclude-newer</i></dt><dd><p>후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p>날짜는 패키지 버전의 릴리스 날짜가 아니라 각 개별 배포 아티팩트의 업로드 시각(즉, 각 파일이 패키지 인덱스에 업로드된 시각)과 비교합니다.</p>
<p>RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)을 받습니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p><code>exclude-newer</code>를 비활성화하려면 <code>false</code>를 사용하세요.</p>
<p><code>UV_EXCLUDE_NEWER</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-version--exclude-newer-package"><a href="#uv-version--exclude-newer-package"><code>--exclude-newer-package</code></a> <i>exclude-newer-package</i></dt><dd><p>특정 패키지에 대해 후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p><code>PACKAGE=DATE</code> 형식의 패키지와 날짜 쌍을 받습니다. 여기서 <code>DATE</code>는 RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)입니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-version--extra-index-url"><a href="#uv-version--extra-index-url"><code>--extra-index-url</code></a> <i>extra-index-url</i></dt><dd><p>(사용 중단: 대신 <code>--index</code>를 사용하세요) <code>--index-url</code>에 더해 사용할 추가 패키지 인덱스 URL입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--index-url</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--extra-index-url</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>UV_EXTRA_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-version--find-links"><a href="#uv-version--find-links"><code>--find-links</code></a>, <code>-f</code> <i>find-links</i></dt><dd><p>레지스트리 인덱스에서 찾은 배포판 외에 후보 배포판을 검색할 위치입니다.</p>
<p>경로인 경우 대상은 최상위 수준에 wheel 파일(<code>.whl</code>) 또는 소스 배포판(예: <code>.tar.gz</code> 또는 <code>.zip</code>) 형태의 패키지를 포함하는 디렉터리여야 합니다.</p>
<p>URL인 경우 페이지는 위에서 설명한 형식을 따르는 패키지 파일 링크의 단순 목록을 포함해야 합니다.</p>
<p><code>UV_FIND_LINKS</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-version--fork-strategy"><a href="#uv-version--fork-strategy"><code>--fork-strategy</code></a> <i>fork-strategy</i></dt><dd><p>Python 버전과 플랫폼에 걸쳐 주어진 패키지의 여러 버전을 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 지원되는 각 Python 버전(<code>requires-python</code>)에 대해 각 패키지의 최신 버전을 선택하도록 최적화하면서, 플랫폼에 걸쳐 선택되는 버전의 수를 최소화합니다.</p>
<p><code>fewest</code>에서는 uv가 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환되는 이전 버전을 선호하여 각 패키지에 대해 선택되는 버전의 수를 최소화합니다.</p>
<p><code>UV_FORK_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>fewest</code>:  각 패키지에 대해 가장 적은 수의 버전을 선택하도록 최적화합니다. 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환된다면 이전 버전을 선호할 수 있습니다.</li>
<li><code>requires-python</code>:  지원되는 각 Python 버전에 대해 각 패키지의 지원되는 최신 버전을 선택하도록 최적화합니다.</li>
</ul></dd><dt id="uv-version--frozen"><a href="#uv-version--frozen"><code>--frozen</code></a></dt><dd><p>프로젝트를 다시 잠그지 않고 버전을 업데이트합니다 [env: UV_FROZEN=]</p>
<p>프로젝트 환경은 동기화되지 않습니다.</p>
</dd><dt id="uv-version--help"><a href="#uv-version--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-version--index"><a href="#uv-version--index"><code>--index</code></a> <i>index</i></dt><dd><p>기본 인덱스에 더해 의존성을 해석할 때 사용할 인덱스입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--default-index</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--index</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p>상대 경로를 인덱스 이름과 구분하려면 Unix에서는 <code>./</code> 또는 <code>../</code>를, Windows에서는 <code>.\\</code>, <code>..\\</code>, <code>./</code> 또는 <code>../</code>를 사용할 수 있습니다.</p>
<p><code>UV_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-version--index-strategy"><a href="#uv-version--index-strategy"><code>--index-strategy</code></a> <i>index-strategy</i></dt><dd><p>여러 인덱스 URL에 대해 해석할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 주어진 패키지를 사용할 수 있는 첫 번째 인덱스에서 멈추고, 해석을 그 첫 번째 인덱스에 있는 것으로 제한합니다(<code>first-index</code>). 이렇게 하면 공격자가 같은 이름의 악성 패키지를 다른 인덱스에 업로드하는 &quot;의존성 혼동(dependency confusion)&quot; 공격을 방지합니다.</p>
<p><code>UV_INDEX_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>first-index</code>:  주어진 패키지 이름에 일치하는 항목을 반환하는 첫 번째 인덱스의 결과만 사용합니다.</li>
<li><code>unsafe-first-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하되, 첫 번째 인덱스의 버전을 모두 소진한 뒤 다음 인덱스로 넘어갑니다.</li>
<li><code>unsafe-best-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하고 발견된 &quot;최선의&quot; 버전을 선호합니다. 패키지 버전이 여러 인덱스에 있으면 첫 번째 인덱스의 항목만 봅니다.</li>
</ul></dd><dt id="uv-version--index-url"><a href="#uv-version--index-url"><code>--index-url</code></a>, <code>-i</code> <i>index-url</i></dt><dd><p>(사용 중단: 대신 <code>--default-index</code>를 사용하세요) Python 패키지 인덱스의 URL입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--extra-index-url</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>UV_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-version--keyring-provider"><a href="#uv-version--keyring-provider"><code>--keyring-provider</code></a> <i>keyring-provider</i></dt><dd><p>인덱스 URL 인증에 <code>keyring</code> 사용을 시도합니다.</p>
<p>현재는 <code>--keyring-provider subprocess</code>만 지원하며, 이는 uv가 <code>keyring</code> CLI를 사용하여 인증을 처리하도록 구성합니다.</p>
<p>기본값은 <code>disabled</code>입니다.</p>
<p><code>UV_KEYRING_PROVIDER</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disabled</code>:  자격 증명 조회에 keyring을 사용하지 않습니다.</li>
<li><code>subprocess</code>:  자격 증명 조회에 <code>keyring</code> 명령을 사용합니다.</li>
</ul></dd><dt id="uv-version--link-mode"><a href="#uv-version--link-mode"><code>--link-mode</code></a> <i>link-mode</i></dt><dd><p>전역 캐시에서 패키지를 설치할 때 사용할 방법입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>clone</code>(Copy-on-Write라고도 함)이고, Windows에서는 <code>hardlink</code>입니다.</p>
<p>경고: 심볼릭 링크 링크 모드는 캐시와 대상 환경을 긴밀하게 결합하므로 사용을 권장하지 않습니다. 예를 들어 캐시를 비우면(<code>uv cache clean</code>) 기반이 되는 소스 파일이 제거되어 설치된 모든 패키지가 깨집니다. 심볼릭 링크는 주의해서 사용하세요.</p>
<p><code>UV_LINK_MODE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>clone</code>:  소스의 패키지를 대상으로 클론(즉, copy-on-write)합니다.</li>
<li><code>copy</code>:  소스의 패키지를 대상으로 복사합니다.</li>
<li><code>hardlink</code>:  소스의 패키지를 대상으로 하드 링크합니다.</li>
<li><code>symlink</code>:  소스의 패키지를 대상으로 심볼릭 링크합니다.</li>
</ul></dd><dt id="uv-version--locked"><a href="#uv-version--locked"><code>--locked</code></a></dt><dd><p><code>uv.lock</code>이 변경되지 않은 상태로 유지되는지 확인합니다 [env: UV_LOCKED=]</p>
<p>잠금 파일이 최신 상태여야 합니다. 잠금 파일이 없거나 업데이트해야 하면 uv는 오류와 함께 종료됩니다.</p>
</dd><dt id="uv-version--managed-python"><a href="#uv-version--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-version--no-binary"><a href="#uv-version--no-binary"><code>--no-binary</code></a></dt><dd><p>미리 빌드된 wheel을 설치하지 않습니다.</p>
<p>주어진 패키지는 소스에서 빌드되어 설치됩니다. 리졸버는 가능한 경우 패키지 메타데이터를 추출하기 위해 여전히 미리 빌드된 wheel을 사용합니다.</p>
<p><code>UV_NO_BINARY</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-version--no-binary-package"><a href="#uv-version--no-binary-package"><code>--no-binary-package</code></a> <i>no-binary-package</i></dt><dd><p>특정 패키지에 대해 미리 빌드된 wheel을 설치하지 않습니다 [env: <code>UV_NO_BINARY_PACKAGE</code>=]</p>
<p>패키지 이름은 환경과 구성의 목록에 추가됩니다. 그 목록과 명령줄에서 앞서 지정한 패키지 이름을 지우려면 <code>:none:</code>을 사용하세요.</p>
</dd><dt id="uv-version--no-build"><a href="#uv-version--no-build"><code>--no-build</code></a></dt><dd><p>소스 배포판을 빌드하지 않습니다.</p>
<p>활성화하면 uv는 이전에 빌드한 소스 배포판의 캐시된 wheel을 재사용하지만, 소스 배포판을 빌드해야 하는 작업은 오류와 함께 종료됩니다. 워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다. 또한 uv는 편집 가능한 요구 사항도 계속 빌드하며, 해당 빌드 백엔드는 임의의 Python 코드를 실행할 수 있습니다.</p>
<p><code>UV_NO_BUILD</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-version--no-build-isolation"><a href="#uv-version--no-build-isolation"><code>--no-build-isolation</code></a></dt><dd><p>소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
<p><code>UV_NO_BUILD_ISOLATION</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-version--no-build-isolation-package"><a href="#uv-version--no-build-isolation-package"><code>--no-build-isolation-package</code></a> <i>no-build-isolation-package</i></dt><dd><p>특정 패키지의 소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 해당 패키지의 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
</dd><dt id="uv-version--no-build-package"><a href="#uv-version--no-build-package"><code>--no-build-package</code></a> <i>no-build-package</i></dt><dd><p>특정 패키지의 소스 배포판을 빌드하지 않습니다 [env: <code>UV_NO_BUILD_PACKAGE</code>=]</p>
<p>워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다.</p>
<p>패키지 이름은 환경과 구성의 목록에 추가됩니다. 그 목록과 명령줄에서 앞서 지정한 패키지 이름을 지우려면 <code>:none:</code>을 사용하세요.</p>
</dd><dt id="uv-version--no-cache"><a href="#uv-version--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-version--no-config"><a href="#uv-version--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-version--no-index"><a href="#uv-version--no-index"><code>--no-index</code></a></dt><dd><p>레지스트리 인덱스(예: PyPI)를 무시하고, 대신 직접 URL 의존성과 <code>--find-links</code>로 제공한 의존성에 의존합니다.</p>
</dd><dt id="uv-version--no-managed-python"><a href="#uv-version--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-version--no-progress"><a href="#uv-version--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-version--no-python-downloads"><a href="#uv-version--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-version--no-require-build-hashes"><a href="#uv-version--no-require-build-hashes"><code>--no-require-build-hashes</code></a></dt><dd><p>모든 빌드 의존성에 해시를 요구하지는 않습니다.</p>
</dd><dt id="uv-version--no-sources"><a href="#uv-version--no-sources"><code>--no-sources</code></a></dt><dd><p>의존성을 해석할 때 <code>tool.uv.sources</code> 테이블을 무시합니다. 워크스페이스, Git, URL 또는 로컬 경로 소스를 사용하는 대신 표준을 준수하는 게시 가능한 패키지 메타데이터를 기준으로 잠그는 데 사용합니다.</p>
<p><code>UV_NO_SOURCES</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-version--no-sources-package"><a href="#uv-version--no-sources-package"><code>--no-sources-package</code></a> <i>no-sources-package</i></dt><dd><p>지정한 패키지에 대해 <code>tool.uv.sources</code> 테이블의 소스를 사용하지 않습니다 [env: <code>UV_NO_SOURCES_PACKAGE</code>=]</p>
</dd><dt id="uv-version--no-sync"><a href="#uv-version--no-sync"><code>--no-sync</code></a></dt><dd><p>프로젝트를 다시 잠근 뒤 가상 환경을 동기화하지 않습니다 [env: UV_NO_SYNC=]</p>
</dd><dt id="uv-version--offline"><a href="#uv-version--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-version--output-format"><a href="#uv-version--output-format"><code>--output-format</code></a> <i>output-format</i></dt><dd><p>출력의 형식입니다.</p>
<p>[기본값: text]</p><p>가능한 값:</p>
<ul>
<li><code>text</code>:  버전을 일반 텍스트로 표시합니다.</li>
<li><code>json</code>:  버전을 JSON으로 표시합니다.</li>
</ul></dd><dt id="uv-version--package"><a href="#uv-version--package"><code>--package</code></a> <i>package</i></dt><dd><p>워크스페이스에 있는 특정 패키지의 버전을 업데이트합니다.</p>
</dd><dt id="uv-version--prerelease"><a href="#uv-version--prerelease"><code>--prerelease</code></a> <i>prerelease</i></dt><dd><p>사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 안정 버전 후보를 선호하며, 활성 제약 조건을 충족하는 모든 안정 버전 후보가 거부된 뒤에만 사전 릴리스로 대체합니다(<code>if-necessary</code>).</p>
<p><code>UV_PRERELEASE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disallow</code>:  모든 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>allow</code>:  모든 사전 릴리스 버전을 허용합니다.</li>
<li><code>if-necessary</code>:  안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다.</li>
<li><code>explicit</code>:  명시적인 사전 릴리스 지정자가 있는 직접 관리하는(first-party) 패키지에 대해 안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다. 다른 모든 패키지에는 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>if-necessary-or-explicit</code>:  <code>if-necessary</code>의 사용 중단된 별칭입니다.</li>
</ul></dd><dt id="uv-version--prerelease-package"><a href="#uv-version--prerelease-package"><code>--prerelease-package</code></a> <i>prerelease-package</i></dt><dd><p>특정 패키지의 사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p><code>PACKAGE=MODE</code> 형식의 패키지와 모드 쌍을 받습니다. 여기서 <code>MODE</code>는 <code>--prerelease</code>가 받는 모든 값입니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-version--project"><a href="#uv-version--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-version--python"><a href="#uv-version--python"><code>--python</code></a>, <code>-p</code> <i>python</i></dt><dd><p>해석과 동기화에 사용할 Python 인터프리터입니다.</p>
<p>Python 검색과 지원되는 요청 형식에 대한 자세한 내용은 <a href="#uv-python">uv python</a>을 참고하세요.</p>
<p><code>UV_PYTHON</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-version--quiet"><a href="#uv-version--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-version--refresh"><a href="#uv-version--refresh"><code>--refresh</code></a></dt><dd><p>캐시된 모든 데이터를 새로 고칩니다.</p>
</dd><dt id="uv-version--refresh-package"><a href="#uv-version--refresh-package"><code>--refresh-package</code></a> <i>refresh-package</i></dt><dd><p>특정 패키지의 캐시된 데이터를 새로 고칩니다.</p>
</dd><dt id="uv-version--reinstall"><a href="#uv-version--reinstall"><code>--reinstall</code></a>, <code>--force-reinstall</code></dt><dd><p>이미 설치되어 있는지와 관계없이 모든 패키지를 다시 설치합니다. <code>--refresh</code>를 함께 적용합니다.</p>
</dd><dt id="uv-version--reinstall-package"><a href="#uv-version--reinstall-package"><code>--reinstall-package</code></a> <i>reinstall-package</i></dt><dd><p>이미 설치되어 있는지와 관계없이 특정 패키지를 다시 설치합니다. <code>--refresh-package</code>를 함께 적용합니다.</p>
</dd><dt id="uv-version--require-build-hashes"><a href="#uv-version--require-build-hashes"><code>--require-build-hashes</code></a></dt><dd><p>모든 빌드 의존성에 해시를 요구합니다.</p>
<p>해시는 <code>tool.uv.build-constraint-dependencies</code> 또는 <code>build-system.requires</code>의 URL 프래그먼트(예: <code>#sha256=...</code>)로 제공할 수 있습니다. 런타임 의존성에는 해시를 요구하지 않습니다.</p>
<p>이 옵션은 <code>--require-hashes</code>와 별개입니다. 그 옵션은 <code>uv pip</code> 설치에서는 런타임 요구 사항에 적용되고, <code>uv build</code>에서는 명령줄 빌드 제약 조건에 적용됩니다.</p>
<p>번들로 포함된 <code>uv_build</code> 백엔드는 uv 실행 파일의 일부이므로 uv가 이를 사용할 때는 해시가 필요하지 않습니다. 빌드 격리를 비활성화하면 빌드 의존성이 이미 설치되어 있어야 하며 그 해시는 확인하지 않습니다.</p>
</dd><dt id="uv-version--resolution"><a href="#uv-version--resolution"><code>--resolution</code></a> <i>resolution</i></dt><dd><p>주어진 패키지 요구 사항에 대해 호환되는 여러 버전 중에서 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 각 패키지의 호환되는 최신 버전을 사용합니다(<code>highest</code>).</p>
<p><code>UV_RESOLUTION</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>highest</code>:  각 패키지의 호환되는 가장 높은 버전으로 해석합니다.</li>
<li><code>lowest</code>:  각 패키지의 호환되는 가장 낮은 버전으로 해석합니다.</li>
<li><code>lowest-direct</code>:  직접 의존성은 호환되는 가장 낮은 버전으로, 전이 의존성은 호환되는 가장 높은 버전으로 해석합니다.</li>
</ul></dd><dt id="uv-version--short"><a href="#uv-version--short"><code>--short</code></a></dt><dd><p>버전만 표시합니다.</p>
<p>기본적으로 uv는 버전 앞에 프로젝트 이름을 표시합니다.</p>
</dd><dt id="uv-version--system-certs"><a href="#uv-version--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-version--tls-ca-store"><a href="#uv-version--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-version--upgrade"><a href="#uv-version--upgrade"><code>--upgrade</code></a>, <code>-U</code></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 패키지 업그레이드를 허용합니다. <code>--refresh</code>를 함께 적용합니다.</p>
</dd><dt id="uv-version--upgrade-group"><a href="#uv-version--upgrade-group"><code>--upgrade-group</code></a> <i>upgrade-group</i></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 의존성 그룹에 있는 모든 패키지의 업그레이드를 허용합니다.</p>
</dd><dt id="uv-version--upgrade-package"><a href="#uv-version--upgrade-package"><code>--upgrade-package</code></a>, <code>-P</code> <i>upgrade-package</i></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 특정 패키지의 업그레이드를 허용합니다. <code>--refresh-package</code>를 함께 적용합니다.</p>
</dd><dt id="uv-version--verbose"><a href="#uv-version--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

## uv sync

프로젝트의 환경을 업데이트합니다.

동기화는 모든 프로젝트 의존성이 설치되어 있고 잠금 파일에 맞게 최신 상태인지 보장합니다.

기본적으로 정확한 동기화를 수행합니다. 즉, uv는 프로젝트의 의존성으로 선언되지 않은 패키지를 제거합니다. 불필요한 패키지를 유지하려면 `--inexact` 플래그를 사용하세요. 불필요한 패키지가 프로젝트 의존성과 충돌하면 여전히 제거됩니다. 또한 `--no-build-isolation`을 사용하면 uv는 빌드 의존성일 수 있는 패키지를 제거하지 않도록 불필요한 패키지를 제거하지 않습니다.

프로젝트 가상 환경(`.venv`)이 없으면 만들어집니다.

`--locked` 또는 `--frozen` 플래그를 지정하지 않는 한 동기화 전에 프로젝트를 다시 잠급니다.

uv는 현재 디렉터리나 상위 디렉터리에서 프로젝트를 검색합니다. 프로젝트를 찾을 수 없으면 uv는 오류와 함께 종료됩니다.

잠금 파일에서 설치할 때 uv는 철회된(yanked) 패키지 버전에 대한 경고를 제공하지 않습니다.

<h3 class="cli-reference">사용법</h3>

```
uv sync [OPTIONS]
```

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-sync--active"><a href="#uv-sync--active"><code>--active</code></a></dt><dd><p>활성 가상 환경에 의존성을 동기화합니다.</p>
<p><code>VIRTUAL_ENV</code> 환경 변수가 설정되어 있으면 프로젝트나 스크립트용 가상 환경을 만들거나 업데이트하는 대신 활성 가상 환경을 선호합니다.</p>
</dd><dt id="uv-sync--all-extras"><a href="#uv-sync--all-extras"><code>--all-extras</code></a></dt><dd><p>모든 선택적 의존성을 포함합니다.</p>
<p><code>tool.uv.conflicts</code>에 둘 이상의 extra가 충돌하는 것으로 선언되어 있으면 이 플래그를 사용할 때 항상 오류가 발생합니다.</p>
<p>모든 선택적 의존성은 항상 해석 결과에 포함되며, 이 옵션은 설치할 패키지의 선택에만 영향을 미칩니다.</p>
</dd><dt id="uv-sync--all-groups"><a href="#uv-sync--all-groups"><code>--all-groups</code></a></dt><dd><p>모든 의존성 그룹의 의존성을 포함합니다.</p>
<p><code>--no-group</code>을 사용하여 특정 그룹을 제외할 수 있습니다.</p>
</dd><dt id="uv-sync--all-packages"><a href="#uv-sync--all-packages"><code>--all-packages</code></a></dt><dd><p>워크스페이스의 모든 패키지를 동기화합니다.</p>
<p>워크스페이스의 환경(<code>.venv</code>)이 모든 워크스페이스 멤버를 포함하도록 업데이트됩니다.</p>
<p><code>--extra</code>, <code>--group</code> 또는 관련 옵션으로 지정한 extra나 그룹은 모든 워크스페이스 멤버에 적용됩니다.</p>
</dd><dt id="uv-sync--allow-insecure-host"><a href="#uv-sync--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-sync--cache-dir"><a href="#uv-sync--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-sync--check"><a href="#uv-sync--check"><code>--check</code></a></dt><dd><p>Python 환경이 프로젝트와 동기화되어 있는지 확인합니다.</p>
<p>환경이 최신 상태가 아니면 uv는 오류와 함께 종료됩니다.</p>
</dd><dt id="uv-sync--color"><a href="#uv-sync--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-sync--compile-bytecode"><a href="#uv-sync--compile-bytecode"><code>--compile-bytecode</code></a>, <code>--compile</code></dt><dd><p>설치 후 Python 파일을 바이트코드로 컴파일합니다.</p>
<p>기본적으로 uv는 Python(<code>.py</code>) 파일을 바이트코드(<code>__pycache__/*.pyc</code>)로 컴파일하지 않으며, 대신 모듈을 처음 임포트할 때 지연 방식으로 컴파일이 수행됩니다. CLI 애플리케이션이나 Docker 컨테이너처럼 시작 시간이 중요한 사용 사례에서는 이 옵션을 활성화하여 설치 시간이 길어지는 대신 시작 시간을 줄일 수 있습니다.</p>
<p>활성화하면 설치 작업(예: <code>uv pip install</code>)은 설치되거나 다시 설치된 Python 파일을 컴파일합니다. 동기화 작업을 수행하는 명령(예: <code>uv sync</code> 또는 <code>uv run</code>)은 수정되지 않는 패키지를 포함하여 site-packages 디렉터리 전체를 처리합니다.</p>
<p><code>UV_COMPILE_BYTECODE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-sync--config-file"><a href="#uv-sync--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-sync--config-setting"><a href="#uv-sync--config-setting"><code>--config-setting</code></a>, <code>--config-settings</code>, <code>-C</code> <i>config-setting</i></dt><dd><p>PEP 517 빌드 백엔드에 전달할 설정으로, <code>KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-sync--config-settings-package"><a href="#uv-sync--config-settings-package"><code>--config-settings-package</code></a>, <code>--config-settings-package</code> <i>config-settings-package</i></dt><dd><p>특정 패키지의 PEP 517 빌드 백엔드에 전달할 설정으로, <code>PACKAGE:KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-sync--default-index"><a href="#uv-sync--default-index"><code>--default-index</code></a> <i>default-index</i></dt><dd><p>기본 패키지 인덱스입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--index</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p><code>UV_DEFAULT_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-sync--directory"><a href="#uv-sync--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-sync--dry-run"><a href="#uv-sync--dry-run"><code>--dry-run</code></a></dt><dd><p>잠금 파일을 쓰거나 프로젝트 환경을 수정하지 않고 모의 실행을 수행합니다.</p>
<p>모의 실행 모드에서 uv는 프로젝트의 의존성을 해석하고 그에 따른 잠금 파일과 프로젝트 환경의 변경 사항을 보고하지만, 둘 중 어느 것도 수정하지 않습니다.</p>
</dd><dt id="uv-sync--exclude-newer"><a href="#uv-sync--exclude-newer"><code>--exclude-newer</code></a> <i>exclude-newer</i></dt><dd><p>후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p>날짜는 패키지 버전의 릴리스 날짜가 아니라 각 개별 배포 아티팩트의 업로드 시각(즉, 각 파일이 패키지 인덱스에 업로드된 시각)과 비교합니다.</p>
<p>RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)을 받습니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p><code>exclude-newer</code>를 비활성화하려면 <code>false</code>를 사용하세요.</p>
<p><code>UV_EXCLUDE_NEWER</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-sync--exclude-newer-package"><a href="#uv-sync--exclude-newer-package"><code>--exclude-newer-package</code></a> <i>exclude-newer-package</i></dt><dd><p>특정 패키지에 대해 후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p><code>PACKAGE=DATE</code> 형식의 패키지와 날짜 쌍을 받습니다. 여기서 <code>DATE</code>는 RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)입니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-sync--extra"><a href="#uv-sync--extra"><code>--extra</code></a> <i>extra</i></dt><dd><p>지정한 extra 이름의 선택적 의존성을 포함합니다.</p>
<p>두 번 이상 지정할 수 있습니다.</p>
<p><code>tool.uv.conflicts</code>에 나타나는 extra나 그룹을 여러 개 지정하면 uv는 오류를 보고합니다.</p>
<p>모든 선택적 의존성은 항상 해석 결과에 포함되며, 이 옵션은 설치할 패키지의 선택에만 영향을 미칩니다.</p>
</dd><dt id="uv-sync--extra-index-url"><a href="#uv-sync--extra-index-url"><code>--extra-index-url</code></a> <i>extra-index-url</i></dt><dd><p>(사용 중단: 대신 <code>--index</code>를 사용하세요) <code>--index-url</code>에 더해 사용할 추가 패키지 인덱스 URL입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--index-url</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--extra-index-url</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>UV_EXTRA_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-sync--find-links"><a href="#uv-sync--find-links"><code>--find-links</code></a>, <code>-f</code> <i>find-links</i></dt><dd><p>레지스트리 인덱스에서 찾은 배포판 외에 후보 배포판을 검색할 위치입니다.</p>
<p>경로인 경우 대상은 최상위 수준에 wheel 파일(<code>.whl</code>) 또는 소스 배포판(예: <code>.tar.gz</code> 또는 <code>.zip</code>) 형태의 패키지를 포함하는 디렉터리여야 합니다.</p>
<p>URL인 경우 페이지는 위에서 설명한 형식을 따르는 패키지 파일 링크의 단순 목록을 포함해야 합니다.</p>
<p><code>UV_FIND_LINKS</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-sync--fork-strategy"><a href="#uv-sync--fork-strategy"><code>--fork-strategy</code></a> <i>fork-strategy</i></dt><dd><p>Python 버전과 플랫폼에 걸쳐 주어진 패키지의 여러 버전을 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 지원되는 각 Python 버전(<code>requires-python</code>)에 대해 각 패키지의 최신 버전을 선택하도록 최적화하면서, 플랫폼에 걸쳐 선택되는 버전의 수를 최소화합니다.</p>
<p><code>fewest</code>에서는 uv가 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환되는 이전 버전을 선호하여 각 패키지에 대해 선택되는 버전의 수를 최소화합니다.</p>
<p><code>UV_FORK_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>fewest</code>:  각 패키지에 대해 가장 적은 수의 버전을 선택하도록 최적화합니다. 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환된다면 이전 버전을 선호할 수 있습니다.</li>
<li><code>requires-python</code>:  지원되는 각 Python 버전에 대해 각 패키지의 지원되는 최신 버전을 선택하도록 최적화합니다.</li>
</ul></dd><dt id="uv-sync--frozen"><a href="#uv-sync--frozen"><code>--frozen</code></a></dt><dd><p><code>uv.lock</code> 파일을 업데이트하지 않고 동기화합니다 [env: UV_FROZEN=]</p>
<p>잠금 파일이 최신 상태인지 확인하는 대신 잠금 파일의 버전을 기준으로 사용합니다. 잠금 파일이 없으면 uv는 오류와 함께 종료됩니다. <code>pyproject.toml</code>에 아직 잠금 파일에 반영되지 않은 의존성 변경이 있으면 그 변경은 환경에 나타나지 않습니다.</p>
</dd><dt id="uv-sync--group"><a href="#uv-sync--group"><code>--group</code></a> <i>group</i></dt><dd><p>지정한 의존성 그룹의 의존성을 포함합니다.</p>
<p><code>tool.uv.conflicts</code>에 나타나는 extra나 그룹을 여러 개 지정하면 uv는 오류를 보고합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-sync--help"><a href="#uv-sync--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-sync--index"><a href="#uv-sync--index"><code>--index</code></a> <i>index</i></dt><dd><p>기본 인덱스에 더해 의존성을 해석할 때 사용할 인덱스입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--default-index</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--index</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p>상대 경로를 인덱스 이름과 구분하려면 Unix에서는 <code>./</code> 또는 <code>../</code>를, Windows에서는 <code>.\\</code>, <code>..\\</code>, <code>./</code> 또는 <code>../</code>를 사용할 수 있습니다.</p>
<p><code>UV_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-sync--index-strategy"><a href="#uv-sync--index-strategy"><code>--index-strategy</code></a> <i>index-strategy</i></dt><dd><p>여러 인덱스 URL에 대해 해석할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 주어진 패키지를 사용할 수 있는 첫 번째 인덱스에서 멈추고, 해석을 그 첫 번째 인덱스에 있는 것으로 제한합니다(<code>first-index</code>). 이렇게 하면 공격자가 같은 이름의 악성 패키지를 다른 인덱스에 업로드하는 &quot;의존성 혼동(dependency confusion)&quot; 공격을 방지합니다.</p>
<p><code>UV_INDEX_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>first-index</code>:  주어진 패키지 이름에 일치하는 항목을 반환하는 첫 번째 인덱스의 결과만 사용합니다.</li>
<li><code>unsafe-first-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하되, 첫 번째 인덱스의 버전을 모두 소진한 뒤 다음 인덱스로 넘어갑니다.</li>
<li><code>unsafe-best-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하고 발견된 &quot;최선의&quot; 버전을 선호합니다. 패키지 버전이 여러 인덱스에 있으면 첫 번째 인덱스의 항목만 봅니다.</li>
</ul></dd><dt id="uv-sync--index-url"><a href="#uv-sync--index-url"><code>--index-url</code></a>, <code>-i</code> <i>index-url</i></dt><dd><p>(사용 중단: 대신 <code>--default-index</code>를 사용하세요) Python 패키지 인덱스의 URL입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--extra-index-url</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>UV_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-sync--inexact"><a href="#uv-sync--inexact"><code>--inexact</code></a>, <code>--no-exact</code></dt><dd><p>환경에 있는 불필요한 패키지를 제거하지 않습니다.</p>
<p>활성화하면 uv는 요구 사항을 충족하는 데 필요한 최소한의 변경만 수행합니다. 기본적으로 동기화는 환경에서 불필요한 패키지를 제거합니다.</p>
</dd><dt id="uv-sync--keyring-provider"><a href="#uv-sync--keyring-provider"><code>--keyring-provider</code></a> <i>keyring-provider</i></dt><dd><p>인덱스 URL 인증에 <code>keyring</code> 사용을 시도합니다.</p>
<p>현재는 <code>--keyring-provider subprocess</code>만 지원하며, 이는 uv가 <code>keyring</code> CLI를 사용하여 인증을 처리하도록 구성합니다.</p>
<p>기본값은 <code>disabled</code>입니다.</p>
<p><code>UV_KEYRING_PROVIDER</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disabled</code>:  자격 증명 조회에 keyring을 사용하지 않습니다.</li>
<li><code>subprocess</code>:  자격 증명 조회에 <code>keyring</code> 명령을 사용합니다.</li>
</ul></dd><dt id="uv-sync--link-mode"><a href="#uv-sync--link-mode"><code>--link-mode</code></a> <i>link-mode</i></dt><dd><p>전역 캐시에서 패키지를 설치할 때 사용할 방법입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>clone</code>(Copy-on-Write라고도 함)이고, Windows에서는 <code>hardlink</code>입니다.</p>
<p>경고: 심볼릭 링크 링크 모드는 캐시와 대상 환경을 긴밀하게 결합하므로 사용을 권장하지 않습니다. 예를 들어 캐시를 비우면(<code>uv cache clean</code>) 기반이 되는 소스 파일이 제거되어 설치된 모든 패키지가 깨집니다. 심볼릭 링크는 주의해서 사용하세요.</p>
<p><code>UV_LINK_MODE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>clone</code>:  소스의 패키지를 대상으로 클론(즉, copy-on-write)합니다.</li>
<li><code>copy</code>:  소스의 패키지를 대상으로 복사합니다.</li>
<li><code>hardlink</code>:  소스의 패키지를 대상으로 하드 링크합니다.</li>
<li><code>symlink</code>:  소스의 패키지를 대상으로 심볼릭 링크합니다.</li>
</ul></dd><dt id="uv-sync--locked"><a href="#uv-sync--locked"><code>--locked</code></a></dt><dd><p><code>uv.lock</code>이 변경되지 않은 상태로 유지되는지 확인합니다 [env: UV_LOCKED=]</p>
<p>잠금 파일이 최신 상태여야 합니다. 잠금 파일이 없거나 업데이트해야 하면 uv는 오류와 함께 종료됩니다.</p>
</dd><dt id="uv-sync--managed-python"><a href="#uv-sync--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-sync--no-binary"><a href="#uv-sync--no-binary"><code>--no-binary</code></a></dt><dd><p>미리 빌드된 wheel을 설치하지 않습니다.</p>
<p>주어진 패키지는 소스에서 빌드되어 설치됩니다. 리졸버는 가능한 경우 패키지 메타데이터를 추출하기 위해 여전히 미리 빌드된 wheel을 사용합니다.</p>
<p><code>UV_NO_BINARY</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-sync--no-binary-package"><a href="#uv-sync--no-binary-package"><code>--no-binary-package</code></a> <i>no-binary-package</i></dt><dd><p>특정 패키지에 대해 미리 빌드된 wheel을 설치하지 않습니다 [env: <code>UV_NO_BINARY_PACKAGE</code>=]</p>
<p>패키지 이름은 환경과 구성의 목록에 추가됩니다. 그 목록과 명령줄에서 앞서 지정한 패키지 이름을 지우려면 <code>:none:</code>을 사용하세요.</p>
</dd><dt id="uv-sync--no-build"><a href="#uv-sync--no-build"><code>--no-build</code></a></dt><dd><p>소스 배포판을 빌드하지 않습니다.</p>
<p>활성화하면 uv는 이전에 빌드한 소스 배포판의 캐시된 wheel을 재사용하지만, 소스 배포판을 빌드해야 하는 작업은 오류와 함께 종료됩니다. 워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다. 또한 uv는 편집 가능한 요구 사항도 계속 빌드하며, 해당 빌드 백엔드는 임의의 Python 코드를 실행할 수 있습니다.</p>
<p><code>UV_NO_BUILD</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-sync--no-build-isolation"><a href="#uv-sync--no-build-isolation"><code>--no-build-isolation</code></a></dt><dd><p>소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
<p><code>UV_NO_BUILD_ISOLATION</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-sync--no-build-isolation-package"><a href="#uv-sync--no-build-isolation-package"><code>--no-build-isolation-package</code></a> <i>no-build-isolation-package</i></dt><dd><p>특정 패키지의 소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 해당 패키지의 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
</dd><dt id="uv-sync--no-build-package"><a href="#uv-sync--no-build-package"><code>--no-build-package</code></a> <i>no-build-package</i></dt><dd><p>특정 패키지의 소스 배포판을 빌드하지 않습니다 [env: <code>UV_NO_BUILD_PACKAGE</code>=]</p>
<p>워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다.</p>
<p>패키지 이름은 환경과 구성의 목록에 추가됩니다. 그 목록과 명령줄에서 앞서 지정한 패키지 이름을 지우려면 <code>:none:</code>을 사용하세요.</p>
</dd><dt id="uv-sync--no-cache"><a href="#uv-sync--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-sync--no-config"><a href="#uv-sync--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-sync--no-default-groups"><a href="#uv-sync--no-default-groups"><code>--no-default-groups</code></a></dt><dd><p>기본 의존성 그룹을 무시합니다.</p>
<p>uv는 기본적으로 <code>tool.uv.default-groups</code>에 정의된 그룹을 포함합니다. 이 옵션은 이를 비활성화하지만, <code>--group</code>으로 특정 그룹을 여전히 포함할 수 있습니다.</p>
<p><code>UV_NO_DEFAULT_GROUPS</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-sync--no-dev"><a href="#uv-sync--no-dev"><code>--no-dev</code></a></dt><dd><p>개발 의존성 그룹을 비활성화합니다 [env: UV_NO_DEV=]</p>
<p>이 옵션은 <code>--no-group dev</code>의 별칭입니다. 대신 모든 기본 그룹을 비활성화하려면 <code>--no-default-groups</code>를 참고하세요.</p>
<p>이 옵션은 프로젝트에서 실행할 때만 사용할 수 있습니다.</p>
</dd><dt id="uv-sync--no-editable"><a href="#uv-sync--no-editable"><code>--no-editable</code></a></dt><dd><p>프로젝트와 워크스페이스 멤버를 포함한 모든 편집 가능한 의존성을 편집 불가능한 형태로 설치합니다 [env: UV_NO_EDITABLE=]</p>
</dd><dt id="uv-sync--no-editable-package"><a href="#uv-sync--no-editable-package"><code>--no-editable-package</code></a> <i>no-editable-package</i></dt><dd><p>지정한 편집 가능한 패키지를 편집 불가능한 형태로 설치합니다.</p>
</dd><dt id="uv-sync--no-extra"><a href="#uv-sync--no-extra"><code>--no-extra</code></a> <i>no-extra</i></dt><dd><p><code>--all-extras</code>를 지정한 경우 지정한 선택적 의존성을 제외합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-sync--no-group"><a href="#uv-sync--no-group"><code>--no-group</code></a> <i>no-group</i></dt><dd><p>지정한 의존성 그룹을 비활성화합니다 [env: <code>UV_NO_GROUP</code>=]</p>
<p>이 옵션은 항상 기본 그룹, <code>--all-groups</code>, <code>--group</code>보다 우선합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-sync--no-index"><a href="#uv-sync--no-index"><code>--no-index</code></a></dt><dd><p>레지스트리 인덱스(예: PyPI)를 무시하고, 대신 직접 URL 의존성과 <code>--find-links</code>로 제공한 의존성에 의존합니다.</p>
</dd><dt id="uv-sync--no-install-local"><a href="#uv-sync--no-install-local"><code>--no-install-local</code></a></dt><dd><p>로컬 경로 의존성을 설치하지 않습니다 [env: UV_NO_INSTALL_LOCAL=]</p>
<p>현재 프로젝트, 워크스페이스 멤버 및 기타 로컬(경로 또는 편집 가능) 패키지를 건너뜁니다. 원격/인덱스 의존성만 설치됩니다. Docker 빌드에서 무거운 서드파티 의존성을 먼저 캐시하고 로컬 패키지를 별도 레이어로 두는 데 유용합니다.</p>
<p>반대 옵션인 <code>--only-install-local</code>을 사용하면 모든 원격 의존성을 제외하고 로컬 패키지<em>만</em> 설치할 수 있습니다.</p>
</dd><dt id="uv-sync--no-install-package"><a href="#uv-sync--no-install-package"><code>--no-install-package</code></a> <i>no-install-package</i></dt><dd><p>주어진 패키지를 설치하지 않습니다.</p>
<p>기본적으로 프로젝트의 모든 의존성이 환경에 설치됩니다. <code>--no-install-package</code> 옵션을 사용하면 특정 패키지를 제외할 수 있습니다. 이로 인해 환경이 깨질 수 있으므로 주의해서 사용해야 합니다.</p>
<p>반대 옵션인 <code>--only-install-package</code>를 사용하면 다른 모든 패키지를 제외하고 지정한 패키지<em>만</em> 설치할 수 있습니다.</p>
</dd><dt id="uv-sync--no-install-project"><a href="#uv-sync--no-install-project"><code>--no-install-project</code></a></dt><dd><p>현재 프로젝트를 설치하지 않습니다 [env: UV_NO_INSTALL_PROJECT=]</p>
<p>기본적으로 현재 프로젝트는 모든 의존성과 함께 환경에 설치됩니다. <code>--no-install-project</code> 옵션을 사용하면 프로젝트를 제외할 수 있지만, 그 의존성은 여전히 모두 설치됩니다. 의존성과 별도로 프로젝트를 설치하여 레이어 캐싱을 최적화할 수 있는 Docker 이미지 빌드 같은 상황에서 특히 유용합니다.</p>
<p>반대 옵션인 <code>--only-install-project</code>를 사용하면 모든 의존성을 제외하고 프로젝트 자체<em>만</em> 설치할 수 있습니다.</p>
</dd><dt id="uv-sync--no-install-workspace"><a href="#uv-sync--no-install-workspace"><code>--no-install-workspace</code></a></dt><dd><p>루트 프로젝트를 포함한 워크스페이스 멤버를 설치하지 않습니다 [env: UV_NO_INSTALL_WORKSPACE=]</p>
<p>기본적으로 모든 워크스페이스 멤버와 그 의존성이 환경에 설치됩니다. <code>--no-install-workspace</code> 옵션을 사용하면 의존성은 유지하면서 모든 워크스페이스 멤버를 제외할 수 있습니다. 의존성과 별도로 워크스페이스를 설치하여 레이어 캐싱을 최적화할 수 있는 Docker 이미지 빌드 같은 상황에서 특히 유용합니다.</p>
<p>반대 옵션인 <code>--only-install-workspace</code>를 사용하면 다른 모든 의존성을 제외하고 워크스페이스 멤버<em>만</em> 설치할 수 있습니다.</p>
</dd><dt id="uv-sync--no-managed-python"><a href="#uv-sync--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-sync--no-progress"><a href="#uv-sync--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-sync--no-python-downloads"><a href="#uv-sync--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-sync--no-require-build-hashes"><a href="#uv-sync--no-require-build-hashes"><code>--no-require-build-hashes</code></a></dt><dd><p>모든 빌드 의존성에 해시를 요구하지는 않습니다.</p>
</dd><dt id="uv-sync--no-sources"><a href="#uv-sync--no-sources"><code>--no-sources</code></a></dt><dd><p>의존성을 해석할 때 <code>tool.uv.sources</code> 테이블을 무시합니다. 워크스페이스, Git, URL 또는 로컬 경로 소스를 사용하는 대신 표준을 준수하는 게시 가능한 패키지 메타데이터를 기준으로 잠그는 데 사용합니다.</p>
<p><code>UV_NO_SOURCES</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-sync--no-sources-package"><a href="#uv-sync--no-sources-package"><code>--no-sources-package</code></a> <i>no-sources-package</i></dt><dd><p>지정한 패키지에 대해 <code>tool.uv.sources</code> 테이블의 소스를 사용하지 않습니다 [env: <code>UV_NO_SOURCES_PACKAGE</code>=]</p>
</dd><dt id="uv-sync--offline"><a href="#uv-sync--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-sync--only-dev"><a href="#uv-sync--only-dev"><code>--only-dev</code></a></dt><dd><p>개발 의존성 그룹만 포함합니다.</p>
<p>프로젝트와 그 의존성은 생략됩니다.</p>
<p>이 옵션은 <code>--only-group dev</code>의 별칭입니다. <code>--no-default-groups</code>를 함께 적용합니다.</p>
</dd><dt id="uv-sync--only-group"><a href="#uv-sync--only-group"><code>--only-group</code></a> <i>only-group</i></dt><dd><p>지정한 의존성 그룹의 의존성만 포함합니다.</p>
<p>프로젝트와 그 의존성은 생략됩니다.</p>
<p>여러 번 지정할 수 있습니다. <code>--no-default-groups</code>를 함께 적용합니다.</p>
</dd><dt id="uv-sync--output-format"><a href="#uv-sync--output-format"><code>--output-format</code></a> <i>output-format</i></dt><dd><p>출력 형식을 선택합니다.</p>
<p>JSON 출력은 표준 출력에, 진단 메시지는 표준 오류에 씁니다. JSON 스키마는 실험적이며 경고 없이 변경될 수 있습니다.</p>
<p>[기본값: text]</p><p>가능한 값:</p>
<ul>
<li><code>text</code>:  결과를 사람이 읽을 수 있는 형식으로 표시합니다.</li>
<li><code>json</code>:  결과를 JSON 형식으로 표시합니다.</li>
</ul></dd><dt id="uv-sync--package"><a href="#uv-sync--package"><code>--package</code></a> <i>package</i></dt><dd><p>워크스페이스의 특정 패키지를 동기화합니다.</p>
<p>워크스페이스의 환경(<code>.venv</code>)이 지정한 워크스페이스 멤버 패키지가 선언한 의존성의 부분 집합을 반영하도록 업데이트됩니다.</p>
<p>워크스페이스 멤버 중 하나라도 존재하지 않으면 uv는 오류와 함께 종료됩니다.</p>
</dd><dt id="uv-sync--prerelease"><a href="#uv-sync--prerelease"><code>--prerelease</code></a> <i>prerelease</i></dt><dd><p>사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 안정 버전 후보를 선호하며, 활성 제약 조건을 충족하는 모든 안정 버전 후보가 거부된 뒤에만 사전 릴리스로 대체합니다(<code>if-necessary</code>).</p>
<p><code>UV_PRERELEASE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disallow</code>:  모든 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>allow</code>:  모든 사전 릴리스 버전을 허용합니다.</li>
<li><code>if-necessary</code>:  안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다.</li>
<li><code>explicit</code>:  명시적인 사전 릴리스 지정자가 있는 직접 관리하는(first-party) 패키지에 대해 안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다. 다른 모든 패키지에는 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>if-necessary-or-explicit</code>:  <code>if-necessary</code>의 사용 중단된 별칭입니다.</li>
</ul></dd><dt id="uv-sync--prerelease-package"><a href="#uv-sync--prerelease-package"><code>--prerelease-package</code></a> <i>prerelease-package</i></dt><dd><p>특정 패키지의 사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p><code>PACKAGE=MODE</code> 형식의 패키지와 모드 쌍을 받습니다. 여기서 <code>MODE</code>는 <code>--prerelease</code>가 받는 모든 값입니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-sync--project"><a href="#uv-sync--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-sync--python"><a href="#uv-sync--python"><code>--python</code></a>, <code>-p</code> <i>python</i></dt><dd><p>프로젝트 환경에 사용할 Python 인터프리터입니다.</p>
<p>기본적으로 프로젝트의 <code>requires-python</code> 제약 조건을 충족하는 첫 번째 인터프리터를 사용합니다.</p>
<p>가상 환경에 있는 Python 인터프리터를 제공하면 패키지는 주어진 환경에 동기화되지 않습니다. 그 인터프리터는 프로젝트에 가상 환경을 만드는 데 사용됩니다.</p>
<p>Python 검색과 지원되는 요청 형식에 대한 자세한 내용은 <a href="#uv-python">uv python</a>을 참고하세요.</p>
<p><code>UV_PYTHON</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-sync--python-platform"><a href="#uv-sync--python-platform"><code>--python-platform</code></a> <i>python-platform</i></dt><dd><p>요구 사항을 설치할 대상 플랫폼입니다.</p>
<p><code>x86_64-unknown-linux-gnu</code> 또는 <code>aarch64-apple-darwin</code>처럼 대상 플랫폼을 CPU, 공급업체, 운영 체제 이름으로 설명하는 문자열인 &quot;타깃 트리플(target triple)&quot;로 나타냅니다.</p>
<p>macOS(Darwin)를 대상으로 할 때 기본 최소 버전은 <code>13.0</code>입니다. 다른 최소 버전(예: <code>14.0</code>)을 지정하려면 <code>MACOSX_DEPLOYMENT_TARGET</code>을 사용하세요.</p>
<p>iOS를 대상으로 할 때 기본 최소 버전은 <code>13.0</code>입니다. 다른 최소 버전(예: <code>14.0</code>)을 지정하려면 <code>IPHONEOS_DEPLOYMENT_TARGET</code>을 사용하세요.</p>
<p>Android를 대상으로 할 때 기본 최소 Android API 수준은 <code>24</code>입니다. 다른 최소 버전(예: <code>26</code>)을 지정하려면 <code>ANDROID_API_LEVEL</code>을 사용하세요.</p>
<p>경고: 지정하면 uv는 <em>대상</em> 플랫폼과 호환되는 wheel을 선택하므로, 설치된 배포판이 <em>현재</em> 플랫폼과 호환되지 않을 수 있습니다. 반대로 소스에서 빌드한 배포판은 <em>현재</em> 플랫폼용으로 빌드되므로 <em>대상</em> 플랫폼과 호환되지 않을 수 있습니다. <code>--python-platform</code> 옵션은 고급 사용 사례를 위한 것입니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>windows</code>:  Windows의 기본 타깃인 <code>x86_64-pc-windows-msvc</code>의 별칭입니다.</li>
<li><code>linux</code>:  Linux의 기본 타깃인 <code>x86_64-unknown-linux-gnu</code>의 별칭입니다.</li>
<li><code>macos</code>:  macOS의 기본 타깃인 <code>aarch64-apple-darwin</code>의 별칭입니다.</li>
<li><code>x86_64-pc-windows-msvc</code>:  64비트 x86 Windows 타깃입니다.</li>
<li><code>aarch64-pc-windows-msvc</code>:  ARM64 Windows 타깃입니다.</li>
<li><code>i686-pc-windows-msvc</code>:  32비트 x86 Windows 타깃입니다.</li>
<li><code>x86_64-unknown-linux-gnu</code>:  x86 Linux 타깃입니다. <code>x86_64-manylinux_2_28</code>과 동일합니다.</li>
<li><code>aarch64-apple-darwin</code>:  Apple Silicon 기기에서 볼 수 있는 ARM 기반 macOS 타깃입니다.</li>
<li><code>x86_64-apple-darwin</code>:  x86 macOS 타깃입니다.</li>
<li><code>aarch64-unknown-linux-gnu</code>:  ARM64 Linux 타깃입니다. <code>aarch64-manylinux_2_28</code>과 동일합니다.</li>
<li><code>aarch64-unknown-linux-musl</code>:  ARM64 Linux 타깃입니다.</li>
<li><code>x86_64-unknown-linux-musl</code>:  <code>x86_64</code> Linux 타깃입니다.</li>
<li><code>riscv64-unknown-linux</code>:  RISCV64 Linux 타깃입니다.</li>
<li><code>x86_64-manylinux2014</code>:  <code>manylinux2014</code> 플랫폼용 <code>x86_64</code> 타깃입니다. <code>x86_64-manylinux_2_17</code>과 동일합니다.</li>
<li><code>x86_64-manylinux_2_17</code>:  <code>manylinux_2_17</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_28</code>:  <code>manylinux_2_28</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_31</code>:  <code>manylinux_2_31</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_32</code>:  <code>manylinux_2_32</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_33</code>:  <code>manylinux_2_33</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_34</code>:  <code>manylinux_2_34</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_35</code>:  <code>manylinux_2_35</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_36</code>:  <code>manylinux_2_36</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_37</code>:  <code>manylinux_2_37</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_38</code>:  <code>manylinux_2_38</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_39</code>:  <code>manylinux_2_39</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_40</code>:  <code>manylinux_2_40</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>aarch64-manylinux2014</code>:  <code>manylinux2014</code> 플랫폼용 ARM64 타깃입니다. <code>aarch64-manylinux_2_17</code>과 동일합니다.</li>
<li><code>aarch64-manylinux_2_17</code>:  <code>manylinux_2_17</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_28</code>:  <code>manylinux_2_28</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_31</code>:  <code>manylinux_2_31</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_32</code>:  <code>manylinux_2_32</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_33</code>:  <code>manylinux_2_33</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_34</code>:  <code>manylinux_2_34</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_35</code>:  <code>manylinux_2_35</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_36</code>:  <code>manylinux_2_36</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_37</code>:  <code>manylinux_2_37</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_38</code>:  <code>manylinux_2_38</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_39</code>:  <code>manylinux_2_39</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_40</code>:  <code>manylinux_2_40</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-linux-android</code>:  ARM64 Android 타깃입니다.</li>
<li><code>x86_64-linux-android</code>:  <code>x86_64</code> Android 타깃입니다.</li>
<li><code>wasm32-pyodide2024</code>:  Pyodide 2024 플랫폼을 사용하는 wasm32 타깃입니다. Python 3.12와 함께 사용하기 위한 것입니다. <a href="https://pyodide.org/en/stable/development/abi/312.html">https://pyodide.org/en/stable/development/abi/312.html</a>을 참고하세요.</li>
<li><code>wasm32-pyodide2025</code>:  Pyodide 2025 플랫폼을 사용하는 wasm32 타깃입니다. Python 3.13과 함께 사용하기 위한 것입니다. <a href="https://pyodide.org/en/stable/development/abi/313.html">https://pyodide.org/en/stable/development/abi/313.html</a>을 참고하세요.</li>
<li><code>wasm32-pyemscripten_2026_0</code>:  <code>pyemscripten_2026_0</code> 플랫폼을 사용하는 wasm32 타깃입니다. Python 3.14와 함께 사용하기 위한 것입니다. <a href="https://pyodide.org/en/stable/development/abi/314.html">https://pyodide.org/en/stable/development/abi/314.html</a>을 참고하세요.</li>
<li><code>arm64-apple-ios</code>:  iOS 기기용 ARM64 타깃입니다.</li>
<li><code>arm64-apple-ios-simulator</code>:  iOS 시뮬레이터용 ARM64 타깃입니다.</li>
<li><code>x86_64-apple-ios-simulator</code>:  iOS 시뮬레이터용 <code>x86_64</code> 타깃입니다.</li>
</ul></dd><dt id="uv-sync--quiet"><a href="#uv-sync--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-sync--refresh"><a href="#uv-sync--refresh"><code>--refresh</code></a></dt><dd><p>캐시된 모든 데이터를 새로 고칩니다.</p>
</dd><dt id="uv-sync--refresh-package"><a href="#uv-sync--refresh-package"><code>--refresh-package</code></a> <i>refresh-package</i></dt><dd><p>특정 패키지의 캐시된 데이터를 새로 고칩니다.</p>
</dd><dt id="uv-sync--reinstall"><a href="#uv-sync--reinstall"><code>--reinstall</code></a>, <code>--force-reinstall</code></dt><dd><p>이미 설치되어 있는지와 관계없이 모든 패키지를 다시 설치합니다. <code>--refresh</code>를 함께 적용합니다.</p>
</dd><dt id="uv-sync--reinstall-package"><a href="#uv-sync--reinstall-package"><code>--reinstall-package</code></a> <i>reinstall-package</i></dt><dd><p>이미 설치되어 있는지와 관계없이 특정 패키지를 다시 설치합니다. <code>--refresh-package</code>를 함께 적용합니다.</p>
</dd><dt id="uv-sync--require-build-hashes"><a href="#uv-sync--require-build-hashes"><code>--require-build-hashes</code></a></dt><dd><p>모든 빌드 의존성에 해시를 요구합니다.</p>
<p>해시는 <code>tool.uv.build-constraint-dependencies</code> 또는 <code>build-system.requires</code>의 URL 프래그먼트(예: <code>#sha256=...</code>)로 제공할 수 있습니다. 런타임 의존성에는 해시를 요구하지 않습니다.</p>
<p>이 옵션은 <code>--require-hashes</code>와 별개입니다. 그 옵션은 <code>uv pip</code> 설치에서는 런타임 요구 사항에 적용되고, <code>uv build</code>에서는 명령줄 빌드 제약 조건에 적용됩니다.</p>
<p>번들로 포함된 <code>uv_build</code> 백엔드는 uv 실행 파일의 일부이므로 uv가 이를 사용할 때는 해시가 필요하지 않습니다. 빌드 격리를 비활성화하면 빌드 의존성이 이미 설치되어 있어야 하며 그 해시는 확인하지 않습니다.</p>
</dd><dt id="uv-sync--resolution"><a href="#uv-sync--resolution"><code>--resolution</code></a> <i>resolution</i></dt><dd><p>주어진 패키지 요구 사항에 대해 호환되는 여러 버전 중에서 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 각 패키지의 호환되는 최신 버전을 사용합니다(<code>highest</code>).</p>
<p><code>UV_RESOLUTION</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>highest</code>:  각 패키지의 호환되는 가장 높은 버전으로 해석합니다.</li>
<li><code>lowest</code>:  각 패키지의 호환되는 가장 낮은 버전으로 해석합니다.</li>
<li><code>lowest-direct</code>:  직접 의존성은 호환되는 가장 낮은 버전으로, 전이 의존성은 호환되는 가장 높은 버전으로 해석합니다.</li>
</ul></dd><dt id="uv-sync--script"><a href="#uv-sync--script"><code>--script</code></a> <i>script</i></dt><dd><p>현재 프로젝트가 아니라 Python 스크립트의 환경을 동기화합니다.</p>
<p>지정하면 uv는 PEP 723에 따라 스크립트의 인라인 메타데이터 테이블을 기반으로 의존성을 동기화합니다.</p>
</dd><dt id="uv-sync--system-certs"><a href="#uv-sync--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-sync--tls-ca-store"><a href="#uv-sync--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-sync--upgrade"><a href="#uv-sync--upgrade"><code>--upgrade</code></a>, <code>-U</code></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 패키지 업그레이드를 허용합니다. <code>--refresh</code>를 함께 적용합니다.</p>
</dd><dt id="uv-sync--upgrade-group"><a href="#uv-sync--upgrade-group"><code>--upgrade-group</code></a> <i>upgrade-group</i></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 의존성 그룹에 있는 모든 패키지의 업그레이드를 허용합니다.</p>
</dd><dt id="uv-sync--upgrade-package"><a href="#uv-sync--upgrade-package"><code>--upgrade-package</code></a>, <code>-P</code> <i>upgrade-package</i></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 특정 패키지의 업그레이드를 허용합니다. <code>--refresh-package</code>를 함께 적용합니다.</p>
</dd><dt id="uv-sync--verbose"><a href="#uv-sync--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

## uv lock

프로젝트의 잠금 파일을 업데이트합니다.

프로젝트 잠금 파일(`uv.lock`)이 없으면 만들어집니다. 잠금 파일이 있으면 그 내용을 해석의 선호 사항으로 사용합니다.

프로젝트의 의존성에 변경 사항이 없으면 `--upgrade` 플래그를 지정하지 않는 한 잠금은 효과가 없습니다.

<h3 class="cli-reference">사용법</h3>

```
uv lock [OPTIONS]
```

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-lock--allow-insecure-host"><a href="#uv-lock--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-lock--cache-dir"><a href="#uv-lock--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-lock--check"><a href="#uv-lock--check"><code>--check</code></a></dt><dd><p>잠금 파일이 최신 상태인지 확인합니다.</p>
<p>해석 후에도 <code>uv.lock</code>이 변경되지 않은 상태로 유지되는지 확인합니다. 잠금 파일이 없거나 업데이트해야 하면 uv는 오류와 함께 종료됩니다.</p>
<p><code>--locked</code>와 동일합니다.</p>
</dd><dt id="uv-lock--check-exists"><a href="#uv-lock--check-exists"><code>--check-exists</code></a></dt><dd><p>최신 상태인지 확인하지 않고 <code>uv.lock</code>이 존재하는지만 확인합니다 [env: UV_FROZEN=]</p>
<p><code>--frozen</code>과 동일합니다.</p>
</dd><dt id="uv-lock--color"><a href="#uv-lock--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-lock--config-file"><a href="#uv-lock--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-lock--config-setting"><a href="#uv-lock--config-setting"><code>--config-setting</code></a>, <code>--config-settings</code>, <code>-C</code> <i>config-setting</i></dt><dd><p>PEP 517 빌드 백엔드에 전달할 설정으로, <code>KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-lock--config-settings-package"><a href="#uv-lock--config-settings-package"><code>--config-settings-package</code></a>, <code>--config-settings-package</code> <i>config-settings-package</i></dt><dd><p>특정 패키지의 PEP 517 빌드 백엔드에 전달할 설정으로, <code>PACKAGE:KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-lock--default-index"><a href="#uv-lock--default-index"><code>--default-index</code></a> <i>default-index</i></dt><dd><p>기본 패키지 인덱스입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--index</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p><code>UV_DEFAULT_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-lock--directory"><a href="#uv-lock--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-lock--dry-run"><a href="#uv-lock--dry-run"><code>--dry-run</code></a></dt><dd><p>잠금 파일을 쓰지 않고 모의 실행을 수행합니다.</p>
<p>모의 실행 모드에서 uv는 프로젝트의 의존성을 해석하고 그에 따른 변경 사항을 보고하지만, 잠금 파일을 디스크에 쓰지 않습니다.</p>
</dd><dt id="uv-lock--exclude-newer"><a href="#uv-lock--exclude-newer"><code>--exclude-newer</code></a> <i>exclude-newer</i></dt><dd><p>후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p>날짜는 패키지 버전의 릴리스 날짜가 아니라 각 개별 배포 아티팩트의 업로드 시각(즉, 각 파일이 패키지 인덱스에 업로드된 시각)과 비교합니다.</p>
<p>RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)을 받습니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p><code>exclude-newer</code>를 비활성화하려면 <code>false</code>를 사용하세요.</p>
<p><code>UV_EXCLUDE_NEWER</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-lock--exclude-newer-package"><a href="#uv-lock--exclude-newer-package"><code>--exclude-newer-package</code></a> <i>exclude-newer-package</i></dt><dd><p>특정 패키지에 대해 후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p><code>PACKAGE=DATE</code> 형식의 패키지와 날짜 쌍을 받습니다. 여기서 <code>DATE</code>는 RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)입니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-lock--extra-index-url"><a href="#uv-lock--extra-index-url"><code>--extra-index-url</code></a> <i>extra-index-url</i></dt><dd><p>(사용 중단: 대신 <code>--index</code>를 사용하세요) <code>--index-url</code>에 더해 사용할 추가 패키지 인덱스 URL입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--index-url</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--extra-index-url</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>UV_EXTRA_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-lock--find-links"><a href="#uv-lock--find-links"><code>--find-links</code></a>, <code>-f</code> <i>find-links</i></dt><dd><p>레지스트리 인덱스에서 찾은 배포판 외에 후보 배포판을 검색할 위치입니다.</p>
<p>경로인 경우 대상은 최상위 수준에 wheel 파일(<code>.whl</code>) 또는 소스 배포판(예: <code>.tar.gz</code> 또는 <code>.zip</code>) 형태의 패키지를 포함하는 디렉터리여야 합니다.</p>
<p>URL인 경우 페이지는 위에서 설명한 형식을 따르는 패키지 파일 링크의 단순 목록을 포함해야 합니다.</p>
<p><code>UV_FIND_LINKS</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-lock--fork-strategy"><a href="#uv-lock--fork-strategy"><code>--fork-strategy</code></a> <i>fork-strategy</i></dt><dd><p>Python 버전과 플랫폼에 걸쳐 주어진 패키지의 여러 버전을 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 지원되는 각 Python 버전(<code>requires-python</code>)에 대해 각 패키지의 최신 버전을 선택하도록 최적화하면서, 플랫폼에 걸쳐 선택되는 버전의 수를 최소화합니다.</p>
<p><code>fewest</code>에서는 uv가 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환되는 이전 버전을 선호하여 각 패키지에 대해 선택되는 버전의 수를 최소화합니다.</p>
<p><code>UV_FORK_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>fewest</code>:  각 패키지에 대해 가장 적은 수의 버전을 선택하도록 최적화합니다. 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환된다면 이전 버전을 선호할 수 있습니다.</li>
<li><code>requires-python</code>:  지원되는 각 Python 버전에 대해 각 패키지의 지원되는 최신 버전을 선택하도록 최적화합니다.</li>
</ul></dd><dt id="uv-lock--help"><a href="#uv-lock--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-lock--index"><a href="#uv-lock--index"><code>--index</code></a> <i>index</i></dt><dd><p>기본 인덱스에 더해 의존성을 해석할 때 사용할 인덱스입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--default-index</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--index</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p>상대 경로를 인덱스 이름과 구분하려면 Unix에서는 <code>./</code> 또는 <code>../</code>를, Windows에서는 <code>.\\</code>, <code>..\\</code>, <code>./</code> 또는 <code>../</code>를 사용할 수 있습니다.</p>
<p><code>UV_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-lock--index-strategy"><a href="#uv-lock--index-strategy"><code>--index-strategy</code></a> <i>index-strategy</i></dt><dd><p>여러 인덱스 URL에 대해 해석할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 주어진 패키지를 사용할 수 있는 첫 번째 인덱스에서 멈추고, 해석을 그 첫 번째 인덱스에 있는 것으로 제한합니다(<code>first-index</code>). 이렇게 하면 공격자가 같은 이름의 악성 패키지를 다른 인덱스에 업로드하는 &quot;의존성 혼동(dependency confusion)&quot; 공격을 방지합니다.</p>
<p><code>UV_INDEX_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>first-index</code>:  주어진 패키지 이름에 일치하는 항목을 반환하는 첫 번째 인덱스의 결과만 사용합니다.</li>
<li><code>unsafe-first-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하되, 첫 번째 인덱스의 버전을 모두 소진한 뒤 다음 인덱스로 넘어갑니다.</li>
<li><code>unsafe-best-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하고 발견된 &quot;최선의&quot; 버전을 선호합니다. 패키지 버전이 여러 인덱스에 있으면 첫 번째 인덱스의 항목만 봅니다.</li>
</ul></dd><dt id="uv-lock--index-url"><a href="#uv-lock--index-url"><code>--index-url</code></a>, <code>-i</code> <i>index-url</i></dt><dd><p>(사용 중단: 대신 <code>--default-index</code>를 사용하세요) Python 패키지 인덱스의 URL입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--extra-index-url</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>UV_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-lock--keyring-provider"><a href="#uv-lock--keyring-provider"><code>--keyring-provider</code></a> <i>keyring-provider</i></dt><dd><p>인덱스 URL 인증에 <code>keyring</code> 사용을 시도합니다.</p>
<p>현재는 <code>--keyring-provider subprocess</code>만 지원하며, 이는 uv가 <code>keyring</code> CLI를 사용하여 인증을 처리하도록 구성합니다.</p>
<p>기본값은 <code>disabled</code>입니다.</p>
<p><code>UV_KEYRING_PROVIDER</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disabled</code>:  자격 증명 조회에 keyring을 사용하지 않습니다.</li>
<li><code>subprocess</code>:  자격 증명 조회에 <code>keyring</code> 명령을 사용합니다.</li>
</ul></dd><dt id="uv-lock--link-mode"><a href="#uv-lock--link-mode"><code>--link-mode</code></a> <i>link-mode</i></dt><dd><p>전역 캐시에서 패키지를 설치할 때 사용할 방법입니다.</p>
<p>이 옵션은 소스 배포판을 빌드할 때만 사용됩니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>clone</code>(Copy-on-Write라고도 함)이고, Windows에서는 <code>hardlink</code>입니다.</p>
<p>경고: 심볼릭 링크 링크 모드는 캐시와 대상 환경을 긴밀하게 결합하므로 사용을 권장하지 않습니다. 예를 들어 캐시를 비우면(<code>uv cache clean</code>) 기반이 되는 소스 파일이 제거되어 설치된 모든 패키지가 깨집니다. 심볼릭 링크는 주의해서 사용하세요.</p>
<p><code>UV_LINK_MODE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>clone</code>:  소스의 패키지를 대상으로 클론(즉, copy-on-write)합니다.</li>
<li><code>copy</code>:  소스의 패키지를 대상으로 복사합니다.</li>
<li><code>hardlink</code>:  소스의 패키지를 대상으로 하드 링크합니다.</li>
<li><code>symlink</code>:  소스의 패키지를 대상으로 심볼릭 링크합니다.</li>
</ul></dd><dt id="uv-lock--managed-python"><a href="#uv-lock--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-lock--no-binary"><a href="#uv-lock--no-binary"><code>--no-binary</code></a></dt><dd><p>미리 빌드된 wheel을 설치하지 않습니다.</p>
<p>주어진 패키지는 소스에서 빌드되어 설치됩니다. 리졸버는 가능한 경우 패키지 메타데이터를 추출하기 위해 여전히 미리 빌드된 wheel을 사용합니다.</p>
<p><code>UV_NO_BINARY</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-lock--no-binary-package"><a href="#uv-lock--no-binary-package"><code>--no-binary-package</code></a> <i>no-binary-package</i></dt><dd><p>특정 패키지에 대해 미리 빌드된 wheel을 설치하지 않습니다 [env: <code>UV_NO_BINARY_PACKAGE</code>=]</p>
<p>패키지 이름은 환경과 구성의 목록에 추가됩니다. 그 목록과 명령줄에서 앞서 지정한 패키지 이름을 지우려면 <code>:none:</code>을 사용하세요.</p>
</dd><dt id="uv-lock--no-build"><a href="#uv-lock--no-build"><code>--no-build</code></a></dt><dd><p>소스 배포판을 빌드하지 않습니다.</p>
<p>활성화하면 uv는 이전에 빌드한 소스 배포판의 캐시된 wheel을 재사용하지만, 소스 배포판을 빌드해야 하는 작업은 오류와 함께 종료됩니다. 워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다. 또한 uv는 편집 가능한 요구 사항도 계속 빌드하며, 해당 빌드 백엔드는 임의의 Python 코드를 실행할 수 있습니다.</p>
<p><code>UV_NO_BUILD</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-lock--no-build-isolation"><a href="#uv-lock--no-build-isolation"><code>--no-build-isolation</code></a></dt><dd><p>소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
<p><code>UV_NO_BUILD_ISOLATION</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-lock--no-build-isolation-package"><a href="#uv-lock--no-build-isolation-package"><code>--no-build-isolation-package</code></a> <i>no-build-isolation-package</i></dt><dd><p>특정 패키지의 소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 해당 패키지의 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
</dd><dt id="uv-lock--no-build-package"><a href="#uv-lock--no-build-package"><code>--no-build-package</code></a> <i>no-build-package</i></dt><dd><p>특정 패키지의 소스 배포판을 빌드하지 않습니다 [env: <code>UV_NO_BUILD_PACKAGE</code>=]</p>
<p>워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다.</p>
<p>패키지 이름은 환경과 구성의 목록에 추가됩니다. 그 목록과 명령줄에서 앞서 지정한 패키지 이름을 지우려면 <code>:none:</code>을 사용하세요.</p>
</dd><dt id="uv-lock--no-cache"><a href="#uv-lock--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-lock--no-config"><a href="#uv-lock--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-lock--no-index"><a href="#uv-lock--no-index"><code>--no-index</code></a></dt><dd><p>레지스트리 인덱스(예: PyPI)를 무시하고, 대신 직접 URL 의존성과 <code>--find-links</code>로 제공한 의존성에 의존합니다.</p>
</dd><dt id="uv-lock--no-managed-python"><a href="#uv-lock--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-lock--no-progress"><a href="#uv-lock--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-lock--no-python-downloads"><a href="#uv-lock--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-lock--no-require-build-hashes"><a href="#uv-lock--no-require-build-hashes"><code>--no-require-build-hashes</code></a></dt><dd><p>모든 빌드 의존성에 해시를 요구하지는 않습니다.</p>
</dd><dt id="uv-lock--no-sources"><a href="#uv-lock--no-sources"><code>--no-sources</code></a></dt><dd><p>의존성을 해석할 때 <code>tool.uv.sources</code> 테이블을 무시합니다. 워크스페이스, Git, URL 또는 로컬 경로 소스를 사용하는 대신 표준을 준수하는 게시 가능한 패키지 메타데이터를 기준으로 잠그는 데 사용합니다.</p>
<p><code>UV_NO_SOURCES</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-lock--no-sources-package"><a href="#uv-lock--no-sources-package"><code>--no-sources-package</code></a> <i>no-sources-package</i></dt><dd><p>지정한 패키지에 대해 <code>tool.uv.sources</code> 테이블의 소스를 사용하지 않습니다 [env: <code>UV_NO_SOURCES_PACKAGE</code>=]</p>
</dd><dt id="uv-lock--offline"><a href="#uv-lock--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-lock--prerelease"><a href="#uv-lock--prerelease"><code>--prerelease</code></a> <i>prerelease</i></dt><dd><p>사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 안정 버전 후보를 선호하며, 활성 제약 조건을 충족하는 모든 안정 버전 후보가 거부된 뒤에만 사전 릴리스로 대체합니다(<code>if-necessary</code>).</p>
<p><code>UV_PRERELEASE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disallow</code>:  모든 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>allow</code>:  모든 사전 릴리스 버전을 허용합니다.</li>
<li><code>if-necessary</code>:  안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다.</li>
<li><code>explicit</code>:  명시적인 사전 릴리스 지정자가 있는 직접 관리하는(first-party) 패키지에 대해 안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다. 다른 모든 패키지에는 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>if-necessary-or-explicit</code>:  <code>if-necessary</code>의 사용 중단된 별칭입니다.</li>
</ul></dd><dt id="uv-lock--prerelease-package"><a href="#uv-lock--prerelease-package"><code>--prerelease-package</code></a> <i>prerelease-package</i></dt><dd><p>특정 패키지의 사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p><code>PACKAGE=MODE</code> 형식의 패키지와 모드 쌍을 받습니다. 여기서 <code>MODE</code>는 <code>--prerelease</code>가 받는 모든 값입니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-lock--project"><a href="#uv-lock--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-lock--python"><a href="#uv-lock--python"><code>--python</code></a>, <code>-p</code> <i>python</i></dt><dd><p>해석 중에 사용할 Python 인터프리터입니다.</p>
<p>wheel이 없을 때 패키지 메타데이터를 확인하기 위해 소스 배포판을 빌드하려면 Python 인터프리터가 필요합니다.</p>
<p><code>requires-python</code>이 설정되지 않은 경우 인터프리터는 최소 Python 버전의 대체 값으로도 사용됩니다.</p>
<p>Python 검색과 지원되는 요청 형식에 대한 자세한 내용은 <a href="#uv-python">uv python</a>을 참고하세요.</p>
<p><code>UV_PYTHON</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-lock--quiet"><a href="#uv-lock--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-lock--refresh"><a href="#uv-lock--refresh"><code>--refresh</code></a></dt><dd><p>캐시된 모든 데이터를 새로 고칩니다.</p>
</dd><dt id="uv-lock--refresh-package"><a href="#uv-lock--refresh-package"><code>--refresh-package</code></a> <i>refresh-package</i></dt><dd><p>특정 패키지의 캐시된 데이터를 새로 고칩니다.</p>
</dd><dt id="uv-lock--require-build-hashes"><a href="#uv-lock--require-build-hashes"><code>--require-build-hashes</code></a></dt><dd><p>모든 빌드 의존성에 해시를 요구합니다.</p>
<p>해시는 <code>tool.uv.build-constraint-dependencies</code> 또는 <code>build-system.requires</code>의 URL 프래그먼트(예: <code>#sha256=...</code>)로 제공할 수 있습니다. 런타임 의존성에는 해시를 요구하지 않습니다.</p>
<p>이 옵션은 <code>--require-hashes</code>와 별개입니다. 그 옵션은 <code>uv pip</code> 설치에서는 런타임 요구 사항에 적용되고, <code>uv build</code>에서는 명령줄 빌드 제약 조건에 적용됩니다.</p>
<p>번들로 포함된 <code>uv_build</code> 백엔드는 uv 실행 파일의 일부이므로 uv가 이를 사용할 때는 해시가 필요하지 않습니다. 빌드 격리를 비활성화하면 빌드 의존성이 이미 설치되어 있어야 하며 그 해시는 확인하지 않습니다.</p>
</dd><dt id="uv-lock--resolution"><a href="#uv-lock--resolution"><code>--resolution</code></a> <i>resolution</i></dt><dd><p>주어진 패키지 요구 사항에 대해 호환되는 여러 버전 중에서 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 각 패키지의 호환되는 최신 버전을 사용합니다(<code>highest</code>).</p>
<p><code>UV_RESOLUTION</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>highest</code>:  각 패키지의 호환되는 가장 높은 버전으로 해석합니다.</li>
<li><code>lowest</code>:  각 패키지의 호환되는 가장 낮은 버전으로 해석합니다.</li>
<li><code>lowest-direct</code>:  직접 의존성은 호환되는 가장 낮은 버전으로, 전이 의존성은 호환되는 가장 높은 버전으로 해석합니다.</li>
</ul></dd><dt id="uv-lock--script"><a href="#uv-lock--script"><code>--script</code></a> <i>script</i></dt><dd><p>현재 프로젝트가 아니라 지정한 Python 스크립트를 잠급니다.</p>
<p>지정하면 uv는 (PEP 723에 따라 인라인 메타데이터 테이블을 기반으로) 스크립트를 스크립트 옆의 <code>.lock</code> 파일로 잠급니다.</p>
</dd><dt id="uv-lock--system-certs"><a href="#uv-lock--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-lock--tls-ca-store"><a href="#uv-lock--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-lock--upgrade"><a href="#uv-lock--upgrade"><code>--upgrade</code></a>, <code>-U</code></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 패키지 업그레이드를 허용합니다. <code>--refresh</code>를 함께 적용합니다.</p>
</dd><dt id="uv-lock--upgrade-group"><a href="#uv-lock--upgrade-group"><code>--upgrade-group</code></a> <i>upgrade-group</i></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 의존성 그룹에 있는 모든 패키지의 업그레이드를 허용합니다.</p>
</dd><dt id="uv-lock--upgrade-package"><a href="#uv-lock--upgrade-package"><code>--upgrade-package</code></a>, <code>-P</code> <i>upgrade-package</i></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 특정 패키지의 업그레이드를 허용합니다. <code>--refresh-package</code>를 함께 적용합니다.</p>
</dd><dt id="uv-lock--verbose"><a href="#uv-lock--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

## uv export

프로젝트의 잠금 파일을 다른 형식으로 내보냅니다.

현재 `requirements.txt`, `pylock.toml`(PEP 751), CycloneDX v1.5 JSON 출력 형식을 지원합니다.

`--locked` 또는 `--frozen` 플래그를 지정하지 않는 한 내보내기 전에 프로젝트를 다시 잠급니다.

uv는 현재 디렉터리나 상위 디렉터리에서 프로젝트를 검색합니다. 프로젝트를 찾을 수 없으면 uv는 오류와 함께 종료됩니다.

워크스페이스에서 작업하는 경우 기본적으로 루트를 내보냅니다. 그러나 `--package` 옵션을 사용하여 특정 멤버를 선택할 수 있습니다.

<h3 class="cli-reference">사용법</h3>

```
uv export [OPTIONS]
```

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-export--all-extras"><a href="#uv-export--all-extras"><code>--all-extras</code></a></dt><dd><p>모든 선택적 의존성을 포함합니다.</p>
</dd><dt id="uv-export--all-groups"><a href="#uv-export--all-groups"><code>--all-groups</code></a></dt><dd><p>모든 의존성 그룹의 의존성을 포함합니다.</p>
<p><code>--no-group</code>을 사용하여 특정 그룹을 제외할 수 있습니다.</p>
</dd><dt id="uv-export--all-packages"><a href="#uv-export--all-packages"><code>--all-packages</code></a></dt><dd><p>워크스페이스 전체를 내보냅니다.</p>
<p>모든 워크스페이스 멤버의 의존성이 내보낸 요구 사항 파일에 포함됩니다.</p>
<p><code>--extra</code>, <code>--group</code> 또는 관련 옵션으로 지정한 extra나 그룹은 모든 워크스페이스 멤버에 적용됩니다.</p>
</dd><dt id="uv-export--allow-insecure-host"><a href="#uv-export--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-export--cache-dir"><a href="#uv-export--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-export--color"><a href="#uv-export--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-export--config-file"><a href="#uv-export--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-export--config-setting"><a href="#uv-export--config-setting"><code>--config-setting</code></a>, <code>--config-settings</code>, <code>-C</code> <i>config-setting</i></dt><dd><p>PEP 517 빌드 백엔드에 전달할 설정으로, <code>KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-export--config-settings-package"><a href="#uv-export--config-settings-package"><code>--config-settings-package</code></a>, <code>--config-settings-package</code> <i>config-settings-package</i></dt><dd><p>특정 패키지의 PEP 517 빌드 백엔드에 전달할 설정으로, <code>PACKAGE:KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-export--default-index"><a href="#uv-export--default-index"><code>--default-index</code></a> <i>default-index</i></dt><dd><p>기본 패키지 인덱스입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--index</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p><code>UV_DEFAULT_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-export--directory"><a href="#uv-export--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-export--emit-find-links"><a href="#uv-export--emit-find-links"><code>--emit-find-links</code></a></dt><dd><p>생성되는 출력 파일에 <code>--find-links</code> 항목을 포함합니다.</p>
</dd><dt id="uv-export--emit-index-url"><a href="#uv-export--emit-index-url"><code>--emit-index-url</code></a></dt><dd><p>생성되는 출력 파일에 <code>--index-url</code> 및 <code>--extra-index-url</code> 항목을 포함합니다.</p>
</dd><dt id="uv-export--exclude-newer"><a href="#uv-export--exclude-newer"><code>--exclude-newer</code></a> <i>exclude-newer</i></dt><dd><p>후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p>날짜는 패키지 버전의 릴리스 날짜가 아니라 각 개별 배포 아티팩트의 업로드 시각(즉, 각 파일이 패키지 인덱스에 업로드된 시각)과 비교합니다.</p>
<p>RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)을 받습니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p><code>exclude-newer</code>를 비활성화하려면 <code>false</code>를 사용하세요.</p>
<p><code>UV_EXCLUDE_NEWER</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-export--exclude-newer-package"><a href="#uv-export--exclude-newer-package"><code>--exclude-newer-package</code></a> <i>exclude-newer-package</i></dt><dd><p>특정 패키지에 대해 후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p><code>PACKAGE=DATE</code> 형식의 패키지와 날짜 쌍을 받습니다. 여기서 <code>DATE</code>는 RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)입니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-export--extra"><a href="#uv-export--extra"><code>--extra</code></a> <i>extra</i></dt><dd><p>지정한 extra 이름의 선택적 의존성을 포함합니다.</p>
<p>두 번 이상 지정할 수 있습니다.</p>
</dd><dt id="uv-export--extra-index-url"><a href="#uv-export--extra-index-url"><code>--extra-index-url</code></a> <i>extra-index-url</i></dt><dd><p>(사용 중단: 대신 <code>--index</code>를 사용하세요) <code>--index-url</code>에 더해 사용할 추가 패키지 인덱스 URL입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--index-url</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--extra-index-url</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>UV_EXTRA_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-export--find-links"><a href="#uv-export--find-links"><code>--find-links</code></a>, <code>-f</code> <i>find-links</i></dt><dd><p>레지스트리 인덱스에서 찾은 배포판 외에 후보 배포판을 검색할 위치입니다.</p>
<p>경로인 경우 대상은 최상위 수준에 wheel 파일(<code>.whl</code>) 또는 소스 배포판(예: <code>.tar.gz</code> 또는 <code>.zip</code>) 형태의 패키지를 포함하는 디렉터리여야 합니다.</p>
<p>URL인 경우 페이지는 위에서 설명한 형식을 따르는 패키지 파일 링크의 단순 목록을 포함해야 합니다.</p>
<p><code>UV_FIND_LINKS</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-export--fork-strategy"><a href="#uv-export--fork-strategy"><code>--fork-strategy</code></a> <i>fork-strategy</i></dt><dd><p>Python 버전과 플랫폼에 걸쳐 주어진 패키지의 여러 버전을 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 지원되는 각 Python 버전(<code>requires-python</code>)에 대해 각 패키지의 최신 버전을 선택하도록 최적화하면서, 플랫폼에 걸쳐 선택되는 버전의 수를 최소화합니다.</p>
<p><code>fewest</code>에서는 uv가 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환되는 이전 버전을 선호하여 각 패키지에 대해 선택되는 버전의 수를 최소화합니다.</p>
<p><code>UV_FORK_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>fewest</code>:  각 패키지에 대해 가장 적은 수의 버전을 선택하도록 최적화합니다. 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환된다면 이전 버전을 선호할 수 있습니다.</li>
<li><code>requires-python</code>:  지원되는 각 Python 버전에 대해 각 패키지의 지원되는 최신 버전을 선택하도록 최적화합니다.</li>
</ul></dd><dt id="uv-export--format"><a href="#uv-export--format"><code>--format</code></a> <i>format</i></dt><dd><p><code>uv.lock</code>을 내보낼 형식입니다.</p>
<p><code>requirements.txt</code>, <code>pylock.toml</code>(PEP 751), CycloneDX v1.5 JSON 출력 형식을 지원합니다.</p>
<p>출력 파일을 지정하면 uv는 그 파일 확장자에서 출력 형식을 추론합니다. 그렇지 않으면 기본값은 <code>requirements.txt</code>입니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>requirements.txt</code>:  <code>requirements.txt</code> 형식으로 내보냅니다.</li>
<li><code>pylock.toml</code>:  <code>pylock.toml</code> 형식으로 내보냅니다.</li>
<li><code>cyclonedx1.5</code>:  <code>CycloneDX</code> v1.5 JSON 형식으로 내보냅니다.</li>
</ul></dd><dt id="uv-export--frozen"><a href="#uv-export--frozen"><code>--frozen</code></a></dt><dd><p>내보내기 전에 <code>uv.lock</code>을 업데이트하지 않습니다 [env: UV_FROZEN=]</p>
<p><code>uv.lock</code>이 없으면 uv는 오류와 함께 종료됩니다.</p>
</dd><dt id="uv-export--group"><a href="#uv-export--group"><code>--group</code></a> <i>group</i></dt><dd><p>지정한 의존성 그룹의 의존성을 포함합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-export--help"><a href="#uv-export--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-export--index"><a href="#uv-export--index"><code>--index</code></a> <i>index</i></dt><dd><p>기본 인덱스에 더해 의존성을 해석할 때 사용할 인덱스입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--default-index</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--index</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p>상대 경로를 인덱스 이름과 구분하려면 Unix에서는 <code>./</code> 또는 <code>../</code>를, Windows에서는 <code>.\\</code>, <code>..\\</code>, <code>./</code> 또는 <code>../</code>를 사용할 수 있습니다.</p>
<p><code>UV_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-export--index-strategy"><a href="#uv-export--index-strategy"><code>--index-strategy</code></a> <i>index-strategy</i></dt><dd><p>여러 인덱스 URL에 대해 해석할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 주어진 패키지를 사용할 수 있는 첫 번째 인덱스에서 멈추고, 해석을 그 첫 번째 인덱스에 있는 것으로 제한합니다(<code>first-index</code>). 이렇게 하면 공격자가 같은 이름의 악성 패키지를 다른 인덱스에 업로드하는 &quot;의존성 혼동(dependency confusion)&quot; 공격을 방지합니다.</p>
<p><code>UV_INDEX_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>first-index</code>:  주어진 패키지 이름에 일치하는 항목을 반환하는 첫 번째 인덱스의 결과만 사용합니다.</li>
<li><code>unsafe-first-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하되, 첫 번째 인덱스의 버전을 모두 소진한 뒤 다음 인덱스로 넘어갑니다.</li>
<li><code>unsafe-best-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하고 발견된 &quot;최선의&quot; 버전을 선호합니다. 패키지 버전이 여러 인덱스에 있으면 첫 번째 인덱스의 항목만 봅니다.</li>
</ul></dd><dt id="uv-export--index-url"><a href="#uv-export--index-url"><code>--index-url</code></a>, <code>-i</code> <i>index-url</i></dt><dd><p>(사용 중단: 대신 <code>--default-index</code>를 사용하세요) Python 패키지 인덱스의 URL입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--extra-index-url</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>UV_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-export--keyring-provider"><a href="#uv-export--keyring-provider"><code>--keyring-provider</code></a> <i>keyring-provider</i></dt><dd><p>인덱스 URL 인증에 <code>keyring</code> 사용을 시도합니다.</p>
<p>현재는 <code>--keyring-provider subprocess</code>만 지원하며, 이는 uv가 <code>keyring</code> CLI를 사용하여 인증을 처리하도록 구성합니다.</p>
<p>기본값은 <code>disabled</code>입니다.</p>
<p><code>UV_KEYRING_PROVIDER</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disabled</code>:  자격 증명 조회에 keyring을 사용하지 않습니다.</li>
<li><code>subprocess</code>:  자격 증명 조회에 <code>keyring</code> 명령을 사용합니다.</li>
</ul></dd><dt id="uv-export--link-mode"><a href="#uv-export--link-mode"><code>--link-mode</code></a> <i>link-mode</i></dt><dd><p>전역 캐시에서 패키지를 설치할 때 사용할 방법입니다.</p>
<p>이 옵션은 소스 배포판을 빌드할 때만 사용됩니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>clone</code>(Copy-on-Write라고도 함)이고, Windows에서는 <code>hardlink</code>입니다.</p>
<p>경고: 심볼릭 링크 링크 모드는 캐시와 대상 환경을 긴밀하게 결합하므로 사용을 권장하지 않습니다. 예를 들어 캐시를 비우면(<code>uv cache clean</code>) 기반이 되는 소스 파일이 제거되어 설치된 모든 패키지가 깨집니다. 심볼릭 링크는 주의해서 사용하세요.</p>
<p><code>UV_LINK_MODE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>clone</code>:  소스의 패키지를 대상으로 클론(즉, copy-on-write)합니다.</li>
<li><code>copy</code>:  소스의 패키지를 대상으로 복사합니다.</li>
<li><code>hardlink</code>:  소스의 패키지를 대상으로 하드 링크합니다.</li>
<li><code>symlink</code>:  소스의 패키지를 대상으로 심볼릭 링크합니다.</li>
</ul></dd><dt id="uv-export--locked"><a href="#uv-export--locked"><code>--locked</code></a></dt><dd><p><code>uv.lock</code>이 변경되지 않은 상태로 유지되는지 확인합니다 [env: UV_LOCKED=]</p>
<p>잠금 파일이 최신 상태여야 합니다. 잠금 파일이 없거나 업데이트해야 하면 uv는 오류와 함께 종료됩니다.</p>
</dd><dt id="uv-export--managed-python"><a href="#uv-export--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-export--no-annotate"><a href="#uv-export--no-annotate"><code>--no-annotate</code></a></dt><dd><p>각 패키지의 출처를 나타내는 주석 어노테이션을 제외합니다.</p>
</dd><dt id="uv-export--no-binary"><a href="#uv-export--no-binary"><code>--no-binary</code></a></dt><dd><p>미리 빌드된 wheel을 설치하지 않습니다.</p>
<p>주어진 패키지는 소스에서 빌드되어 설치됩니다. 리졸버는 가능한 경우 패키지 메타데이터를 추출하기 위해 여전히 미리 빌드된 wheel을 사용합니다.</p>
<p><code>UV_NO_BINARY</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-export--no-binary-package"><a href="#uv-export--no-binary-package"><code>--no-binary-package</code></a> <i>no-binary-package</i></dt><dd><p>특정 패키지에 대해 미리 빌드된 wheel을 설치하지 않습니다 [env: <code>UV_NO_BINARY_PACKAGE</code>=]</p>
<p>패키지 이름은 환경과 구성의 목록에 추가됩니다. 그 목록과 명령줄에서 앞서 지정한 패키지 이름을 지우려면 <code>:none:</code>을 사용하세요.</p>
</dd><dt id="uv-export--no-build"><a href="#uv-export--no-build"><code>--no-build</code></a></dt><dd><p>소스 배포판을 빌드하지 않습니다.</p>
<p>활성화하면 uv는 이전에 빌드한 소스 배포판의 캐시된 wheel을 재사용하지만, 소스 배포판을 빌드해야 하는 작업은 오류와 함께 종료됩니다. 워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다. 또한 uv는 편집 가능한 요구 사항도 계속 빌드하며, 해당 빌드 백엔드는 임의의 Python 코드를 실행할 수 있습니다.</p>
<p><code>UV_NO_BUILD</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-export--no-build-isolation"><a href="#uv-export--no-build-isolation"><code>--no-build-isolation</code></a></dt><dd><p>소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
<p><code>UV_NO_BUILD_ISOLATION</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-export--no-build-isolation-package"><a href="#uv-export--no-build-isolation-package"><code>--no-build-isolation-package</code></a> <i>no-build-isolation-package</i></dt><dd><p>특정 패키지의 소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 해당 패키지의 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
</dd><dt id="uv-export--no-build-package"><a href="#uv-export--no-build-package"><code>--no-build-package</code></a> <i>no-build-package</i></dt><dd><p>특정 패키지의 소스 배포판을 빌드하지 않습니다 [env: <code>UV_NO_BUILD_PACKAGE</code>=]</p>
<p>워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다.</p>
<p>패키지 이름은 환경과 구성의 목록에 추가됩니다. 그 목록과 명령줄에서 앞서 지정한 패키지 이름을 지우려면 <code>:none:</code>을 사용하세요.</p>
</dd><dt id="uv-export--no-cache"><a href="#uv-export--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-export--no-config"><a href="#uv-export--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-export--no-default-groups"><a href="#uv-export--no-default-groups"><code>--no-default-groups</code></a></dt><dd><p>기본 의존성 그룹을 무시합니다.</p>
<p>uv는 기본적으로 <code>tool.uv.default-groups</code>에 정의된 그룹을 포함합니다. 이 옵션은 이를 비활성화하지만, <code>--group</code>으로 특정 그룹을 여전히 포함할 수 있습니다.</p>
<p><code>UV_NO_DEFAULT_GROUPS</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-export--no-dev"><a href="#uv-export--no-dev"><code>--no-dev</code></a></dt><dd><p>개발 의존성 그룹을 비활성화합니다 [env: UV_NO_DEV=]</p>
<p>이 옵션은 <code>--no-group dev</code>의 별칭입니다. 대신 모든 기본 그룹을 비활성화하려면 <code>--no-default-groups</code>를 참고하세요.</p>
<p>이 옵션은 프로젝트에서 실행할 때만 사용할 수 있습니다.</p>
</dd><dt id="uv-export--no-editable"><a href="#uv-export--no-editable"><code>--no-editable</code></a></dt><dd><p>프로젝트와 워크스페이스 멤버를 포함한 모든 편집 가능한 의존성을 편집 불가능한 형태로 내보냅니다 [env: UV_NO_EDITABLE=]</p>
</dd><dt id="uv-export--no-editable-package"><a href="#uv-export--no-editable-package"><code>--no-editable-package</code></a> <i>no-editable-package</i></dt><dd><p>지정한 편집 가능한 패키지를 편집 불가능한 형태로 내보냅니다.</p>
</dd><dt id="uv-export--no-emit-local"><a href="#uv-export--no-emit-local"><code>--no-emit-local</code></a>, <code>--no-install-local</code></dt><dd><p>내보낸 요구 사항에 로컬 경로 의존성을 포함하지 않습니다.</p>
<p>현재 프로젝트, 워크스페이스 멤버 및 기타 로컬(경로 또는 편집 가능) 패키지를 내보내기에서 생략합니다. 원격/인덱스 의존성만 기록됩니다. 서드파티 의존성을 먼저 내보내고 캐시하려는 Docker 및 CI 흐름에 유용합니다.</p>
<p>반대 옵션인 <code>--only-emit-local</code>을 사용하면 모든 원격 의존성을 제외하고 로컬 패키지<em>만</em> 출력할 수 있습니다.</p>
</dd><dt id="uv-export--no-emit-package"><a href="#uv-export--no-emit-package"><code>--no-emit-package</code></a>, <code>--no-install-package</code> <i>no-emit-package</i></dt><dd><p>주어진 패키지를 출력하지 않습니다.</p>
<p>기본적으로 프로젝트의 모든 의존성이 내보낸 요구 사항 파일에 포함됩니다. <code>--no-emit-package</code> 옵션을 사용하면 특정 패키지를 제외할 수 있습니다.</p>
<p>반대 옵션인 <code>--only-emit-package</code>를 사용하면 다른 모든 패키지를 제외하고 지정한 패키지<em>만</em> 출력할 수 있습니다.</p>
</dd><dt id="uv-export--no-emit-project"><a href="#uv-export--no-emit-project"><code>--no-emit-project</code></a>, <code>--no-install-project</code></dt><dd><p>현재 프로젝트를 출력하지 않습니다.</p>
<p>기본적으로 현재 프로젝트는 모든 의존성과 함께 내보낸 요구 사항 파일에 포함됩니다. <code>--no-emit-project</code> 옵션을 사용하면 프로젝트를 제외할 수 있지만, 그 의존성은 모두 포함된 채로 유지됩니다.</p>
<p>반대 옵션인 <code>--only-emit-project</code>를 사용하면 모든 의존성을 제외하고 프로젝트 자체<em>만</em> 출력할 수 있습니다.</p>
</dd><dt id="uv-export--no-emit-workspace"><a href="#uv-export--no-emit-workspace"><code>--no-emit-workspace</code></a>, <code>--no-install-workspace</code></dt><dd><p>루트 프로젝트를 포함한 워크스페이스 멤버를 출력하지 않습니다.</p>
<p>기본적으로 모든 워크스페이스 멤버와 그 의존성은 모든 의존성과 함께 내보낸 요구 사항 파일에 포함됩니다. <code>--no-emit-workspace</code> 옵션을 사용하면 의존성은 유지하면서 모든 워크스페이스 멤버를 제외할 수 있습니다.</p>
<p>반대 옵션인 <code>--only-emit-workspace</code>를 사용하면 다른 모든 의존성을 제외하고 워크스페이스 멤버<em>만</em> 출력할 수 있습니다.</p>
</dd><dt id="uv-export--no-extra"><a href="#uv-export--no-extra"><code>--no-extra</code></a> <i>no-extra</i></dt><dd><p><code>--all-extras</code>를 지정한 경우 지정한 선택적 의존성을 제외합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-export--no-group"><a href="#uv-export--no-group"><code>--no-group</code></a> <i>no-group</i></dt><dd><p>지정한 의존성 그룹을 비활성화합니다 [env: <code>UV_NO_GROUP</code>=]</p>
<p>이 옵션은 항상 기본 그룹, <code>--all-groups</code>, <code>--group</code>보다 우선합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-export--no-hashes"><a href="#uv-export--no-hashes"><code>--no-hashes</code></a></dt><dd><p>생성되는 출력에서 해시를 생략합니다.</p>
</dd><dt id="uv-export--no-header"><a href="#uv-export--no-header"><code>--no-header</code></a></dt><dd><p>생성되는 출력 파일의 맨 위에 있는 주석 헤더를 제외합니다.</p>
</dd><dt id="uv-export--no-index"><a href="#uv-export--no-index"><code>--no-index</code></a></dt><dd><p>레지스트리 인덱스(예: PyPI)를 무시하고, 대신 직접 URL 의존성과 <code>--find-links</code>로 제공한 의존성에 의존합니다.</p>
</dd><dt id="uv-export--no-managed-python"><a href="#uv-export--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-export--no-progress"><a href="#uv-export--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-export--no-python-downloads"><a href="#uv-export--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-export--no-require-build-hashes"><a href="#uv-export--no-require-build-hashes"><code>--no-require-build-hashes</code></a></dt><dd><p>모든 빌드 의존성에 해시를 요구하지는 않습니다.</p>
</dd><dt id="uv-export--no-sources"><a href="#uv-export--no-sources"><code>--no-sources</code></a></dt><dd><p>의존성을 해석할 때 <code>tool.uv.sources</code> 테이블을 무시합니다. 워크스페이스, Git, URL 또는 로컬 경로 소스를 사용하는 대신 표준을 준수하는 게시 가능한 패키지 메타데이터를 기준으로 잠그는 데 사용합니다.</p>
<p><code>UV_NO_SOURCES</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-export--no-sources-package"><a href="#uv-export--no-sources-package"><code>--no-sources-package</code></a> <i>no-sources-package</i></dt><dd><p>지정한 패키지에 대해 <code>tool.uv.sources</code> 테이블의 소스를 사용하지 않습니다 [env: <code>UV_NO_SOURCES_PACKAGE</code>=]</p>
</dd><dt id="uv-export--offline"><a href="#uv-export--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-export--only-dev"><a href="#uv-export--only-dev"><code>--only-dev</code></a></dt><dd><p>개발 의존성 그룹만 포함합니다.</p>
<p>프로젝트와 그 의존성은 생략됩니다.</p>
<p>이 옵션은 <code>--only-group dev</code>의 별칭입니다. <code>--no-default-groups</code>를 함께 적용합니다.</p>
</dd><dt id="uv-export--only-group"><a href="#uv-export--only-group"><code>--only-group</code></a> <i>only-group</i></dt><dd><p>지정한 의존성 그룹의 의존성만 포함합니다.</p>
<p>프로젝트와 그 의존성은 생략됩니다.</p>
<p>여러 번 지정할 수 있습니다. <code>--no-default-groups</code>를 함께 적용합니다.</p>
</dd><dt id="uv-export--output-file"><a href="#uv-export--output-file"><code>--output-file</code></a>, <code>-o</code> <i>output-file</i></dt><dd><p>내보낸 요구 사항을 주어진 파일에 씁니다.</p>
</dd><dt id="uv-export--package"><a href="#uv-export--package"><code>--package</code></a> <i>package</i></dt><dd><p>워크스페이스에 있는 특정 패키지의 의존성을 내보냅니다.</p>
<p>워크스페이스 멤버 중 하나라도 존재하지 않으면 uv는 오류와 함께 종료됩니다.</p>
</dd><dt id="uv-export--prerelease"><a href="#uv-export--prerelease"><code>--prerelease</code></a> <i>prerelease</i></dt><dd><p>사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 안정 버전 후보를 선호하며, 활성 제약 조건을 충족하는 모든 안정 버전 후보가 거부된 뒤에만 사전 릴리스로 대체합니다(<code>if-necessary</code>).</p>
<p><code>UV_PRERELEASE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disallow</code>:  모든 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>allow</code>:  모든 사전 릴리스 버전을 허용합니다.</li>
<li><code>if-necessary</code>:  안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다.</li>
<li><code>explicit</code>:  명시적인 사전 릴리스 지정자가 있는 직접 관리하는(first-party) 패키지에 대해 안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다. 다른 모든 패키지에는 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>if-necessary-or-explicit</code>:  <code>if-necessary</code>의 사용 중단된 별칭입니다.</li>
</ul></dd><dt id="uv-export--prerelease-package"><a href="#uv-export--prerelease-package"><code>--prerelease-package</code></a> <i>prerelease-package</i></dt><dd><p>특정 패키지의 사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p><code>PACKAGE=MODE</code> 형식의 패키지와 모드 쌍을 받습니다. 여기서 <code>MODE</code>는 <code>--prerelease</code>가 받는 모든 값입니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-export--project"><a href="#uv-export--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-export--prune"><a href="#uv-export--prune"><code>--prune</code></a> <i>package</i></dt><dd><p>의존성 트리에서 주어진 패키지를 가지치기합니다.</p>
<p>가지치기한 패키지는 내보낸 요구 사항 파일에서 제외되며, 그 패키지를 제거한 뒤 더 이상 필요하지 않은 의존성도 제외됩니다.</p>
</dd><dt id="uv-export--python"><a href="#uv-export--python"><code>--python</code></a>, <code>-p</code> <i>python</i></dt><dd><p>해석 중에 사용할 Python 인터프리터입니다.</p>
<p>wheel이 없을 때 패키지 메타데이터를 확인하기 위해 소스 배포판을 빌드하려면 Python 인터프리터가 필요합니다.</p>
<p><code>requires-python</code>이 설정되지 않은 경우 인터프리터는 최소 Python 버전의 대체 값으로도 사용됩니다.</p>
<p>Python 검색과 지원되는 요청 형식에 대한 자세한 내용은 <a href="#uv-python">uv python</a>을 참고하세요.</p>
<p><code>UV_PYTHON</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-export--quiet"><a href="#uv-export--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-export--refresh"><a href="#uv-export--refresh"><code>--refresh</code></a></dt><dd><p>캐시된 모든 데이터를 새로 고칩니다.</p>
</dd><dt id="uv-export--refresh-package"><a href="#uv-export--refresh-package"><code>--refresh-package</code></a> <i>refresh-package</i></dt><dd><p>특정 패키지의 캐시된 데이터를 새로 고칩니다.</p>
</dd><dt id="uv-export--require-build-hashes"><a href="#uv-export--require-build-hashes"><code>--require-build-hashes</code></a></dt><dd><p>모든 빌드 의존성에 해시를 요구합니다.</p>
<p>해시는 <code>tool.uv.build-constraint-dependencies</code> 또는 <code>build-system.requires</code>의 URL 프래그먼트(예: <code>#sha256=...</code>)로 제공할 수 있습니다. 런타임 의존성에는 해시를 요구하지 않습니다.</p>
<p>이 옵션은 <code>--require-hashes</code>와 별개입니다. 그 옵션은 <code>uv pip</code> 설치에서는 런타임 요구 사항에 적용되고, <code>uv build</code>에서는 명령줄 빌드 제약 조건에 적용됩니다.</p>
<p>번들로 포함된 <code>uv_build</code> 백엔드는 uv 실행 파일의 일부이므로 uv가 이를 사용할 때는 해시가 필요하지 않습니다. 빌드 격리를 비활성화하면 빌드 의존성이 이미 설치되어 있어야 하며 그 해시는 확인하지 않습니다.</p>
</dd><dt id="uv-export--resolution"><a href="#uv-export--resolution"><code>--resolution</code></a> <i>resolution</i></dt><dd><p>주어진 패키지 요구 사항에 대해 호환되는 여러 버전 중에서 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 각 패키지의 호환되는 최신 버전을 사용합니다(<code>highest</code>).</p>
<p><code>UV_RESOLUTION</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>highest</code>:  각 패키지의 호환되는 가장 높은 버전으로 해석합니다.</li>
<li><code>lowest</code>:  각 패키지의 호환되는 가장 낮은 버전으로 해석합니다.</li>
<li><code>lowest-direct</code>:  직접 의존성은 호환되는 가장 낮은 버전으로, 전이 의존성은 호환되는 가장 높은 버전으로 해석합니다.</li>
</ul></dd><dt id="uv-export--script"><a href="#uv-export--script"><code>--script</code></a> <i>script</i></dt><dd><p>현재 프로젝트가 아니라 지정한 PEP 723 Python 스크립트의 의존성을 내보냅니다.</p>
<p>지정하면 uv는 PEP 723에 따라 스크립트의 인라인 메타데이터 테이블을 기반으로 의존성을 해석합니다.</p>
</dd><dt id="uv-export--system-certs"><a href="#uv-export--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-export--tls-ca-store"><a href="#uv-export--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-export--upgrade"><a href="#uv-export--upgrade"><code>--upgrade</code></a>, <code>-U</code></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 패키지 업그레이드를 허용합니다. <code>--refresh</code>를 함께 적용합니다.</p>
</dd><dt id="uv-export--upgrade-group"><a href="#uv-export--upgrade-group"><code>--upgrade-group</code></a> <i>upgrade-group</i></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 의존성 그룹에 있는 모든 패키지의 업그레이드를 허용합니다.</p>
</dd><dt id="uv-export--upgrade-package"><a href="#uv-export--upgrade-package"><code>--upgrade-package</code></a>, <code>-P</code> <i>upgrade-package</i></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 특정 패키지의 업그레이드를 허용합니다. <code>--refresh-package</code>를 함께 적용합니다.</p>
</dd><dt id="uv-export--verbose"><a href="#uv-export--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

## uv tree

프로젝트의 의존성 트리를 표시합니다.

<h3 class="cli-reference">사용법</h3>

```
uv tree [OPTIONS]
```

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-tree--all-groups"><a href="#uv-tree--all-groups"><code>--all-groups</code></a></dt><dd><p>모든 의존성 그룹의 의존성을 포함합니다.</p>
<p><code>--no-group</code>을 사용하여 특정 그룹을 제외할 수 있습니다.</p>
</dd><dt id="uv-tree--allow-insecure-host"><a href="#uv-tree--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tree--cache-dir"><a href="#uv-tree--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tree--color"><a href="#uv-tree--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-tree--config-file"><a href="#uv-tree--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tree--config-setting"><a href="#uv-tree--config-setting"><code>--config-setting</code></a>, <code>--config-settings</code>, <code>-C</code> <i>config-setting</i></dt><dd><p>PEP 517 빌드 백엔드에 전달할 설정으로, <code>KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-tree--config-settings-package"><a href="#uv-tree--config-settings-package"><code>--config-settings-package</code></a>, <code>--config-settings-package</code> <i>config-settings-package</i></dt><dd><p>특정 패키지의 PEP 517 빌드 백엔드에 전달할 설정으로, <code>PACKAGE:KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-tree--default-index"><a href="#uv-tree--default-index"><code>--default-index</code></a> <i>default-index</i></dt><dd><p>기본 패키지 인덱스입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--index</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p><code>UV_DEFAULT_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tree--depth"><a href="#uv-tree--depth"><code>--depth</code></a>, <code>-d</code> <i>depth</i></dt><dd><p>의존성 트리의 최대 표시 깊이입니다.</p>
<p>[기본값: 255]</p></dd><dt id="uv-tree--directory"><a href="#uv-tree--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tree--exclude-newer"><a href="#uv-tree--exclude-newer"><code>--exclude-newer</code></a> <i>exclude-newer</i></dt><dd><p>후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p>날짜는 패키지 버전의 릴리스 날짜가 아니라 각 개별 배포 아티팩트의 업로드 시각(즉, 각 파일이 패키지 인덱스에 업로드된 시각)과 비교합니다.</p>
<p>RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)을 받습니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p><code>exclude-newer</code>를 비활성화하려면 <code>false</code>를 사용하세요.</p>
<p><code>UV_EXCLUDE_NEWER</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tree--exclude-newer-package"><a href="#uv-tree--exclude-newer-package"><code>--exclude-newer-package</code></a> <i>exclude-newer-package</i></dt><dd><p>특정 패키지에 대해 후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p><code>PACKAGE=DATE</code> 형식의 패키지와 날짜 쌍을 받습니다. 여기서 <code>DATE</code>는 RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)입니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-tree--extra-index-url"><a href="#uv-tree--extra-index-url"><code>--extra-index-url</code></a> <i>extra-index-url</i></dt><dd><p>(사용 중단: 대신 <code>--index</code>를 사용하세요) <code>--index-url</code>에 더해 사용할 추가 패키지 인덱스 URL입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--index-url</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--extra-index-url</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>UV_EXTRA_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tree--find-links"><a href="#uv-tree--find-links"><code>--find-links</code></a>, <code>-f</code> <i>find-links</i></dt><dd><p>레지스트리 인덱스에서 찾은 배포판 외에 후보 배포판을 검색할 위치입니다.</p>
<p>경로인 경우 대상은 최상위 수준에 wheel 파일(<code>.whl</code>) 또는 소스 배포판(예: <code>.tar.gz</code> 또는 <code>.zip</code>) 형태의 패키지를 포함하는 디렉터리여야 합니다.</p>
<p>URL인 경우 페이지는 위에서 설명한 형식을 따르는 패키지 파일 링크의 단순 목록을 포함해야 합니다.</p>
<p><code>UV_FIND_LINKS</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tree--fork-strategy"><a href="#uv-tree--fork-strategy"><code>--fork-strategy</code></a> <i>fork-strategy</i></dt><dd><p>Python 버전과 플랫폼에 걸쳐 주어진 패키지의 여러 버전을 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 지원되는 각 Python 버전(<code>requires-python</code>)에 대해 각 패키지의 최신 버전을 선택하도록 최적화하면서, 플랫폼에 걸쳐 선택되는 버전의 수를 최소화합니다.</p>
<p><code>fewest</code>에서는 uv가 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환되는 이전 버전을 선호하여 각 패키지에 대해 선택되는 버전의 수를 최소화합니다.</p>
<p><code>UV_FORK_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>fewest</code>:  각 패키지에 대해 가장 적은 수의 버전을 선택하도록 최적화합니다. 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환된다면 이전 버전을 선호할 수 있습니다.</li>
<li><code>requires-python</code>:  지원되는 각 Python 버전에 대해 각 패키지의 지원되는 최신 버전을 선택하도록 최적화합니다.</li>
</ul></dd><dt id="uv-tree--format"><a href="#uv-tree--format"><code>--format</code></a> <i>format</i></dt><dd><p>의존성 그래프를 표시할 형식입니다.</p>
<p>[기본값: text]</p><p>가능한 값:</p>
<ul>
<li><code>text</code>:  의존성 그래프를 사람이 읽을 수 있는 트리로 표시합니다.</li>
<li><code>json</code>:  의존성 그래프를 JSON으로 표시합니다.</li>
</ul></dd><dt id="uv-tree--frozen"><a href="#uv-tree--frozen"><code>--frozen</code></a></dt><dd><p>프로젝트를 잠그지 않고 요구 사항을 표시합니다 [env: UV_FROZEN=]</p>
<p>잠금 파일이 없으면 uv는 오류와 함께 종료됩니다.</p>
</dd><dt id="uv-tree--group"><a href="#uv-tree--group"><code>--group</code></a> <i>group</i></dt><dd><p>지정한 의존성 그룹의 의존성을 포함합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-tree--help"><a href="#uv-tree--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-tree--index"><a href="#uv-tree--index"><code>--index</code></a> <i>index</i></dt><dd><p>기본 인덱스에 더해 의존성을 해석할 때 사용할 인덱스입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--default-index</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--index</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p>상대 경로를 인덱스 이름과 구분하려면 Unix에서는 <code>./</code> 또는 <code>../</code>를, Windows에서는 <code>.\\</code>, <code>..\\</code>, <code>./</code> 또는 <code>../</code>를 사용할 수 있습니다.</p>
<p><code>UV_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tree--index-strategy"><a href="#uv-tree--index-strategy"><code>--index-strategy</code></a> <i>index-strategy</i></dt><dd><p>여러 인덱스 URL에 대해 해석할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 주어진 패키지를 사용할 수 있는 첫 번째 인덱스에서 멈추고, 해석을 그 첫 번째 인덱스에 있는 것으로 제한합니다(<code>first-index</code>). 이렇게 하면 공격자가 같은 이름의 악성 패키지를 다른 인덱스에 업로드하는 &quot;의존성 혼동(dependency confusion)&quot; 공격을 방지합니다.</p>
<p><code>UV_INDEX_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>first-index</code>:  주어진 패키지 이름에 일치하는 항목을 반환하는 첫 번째 인덱스의 결과만 사용합니다.</li>
<li><code>unsafe-first-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하되, 첫 번째 인덱스의 버전을 모두 소진한 뒤 다음 인덱스로 넘어갑니다.</li>
<li><code>unsafe-best-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하고 발견된 &quot;최선의&quot; 버전을 선호합니다. 패키지 버전이 여러 인덱스에 있으면 첫 번째 인덱스의 항목만 봅니다.</li>
</ul></dd><dt id="uv-tree--index-url"><a href="#uv-tree--index-url"><code>--index-url</code></a>, <code>-i</code> <i>index-url</i></dt><dd><p>(사용 중단: 대신 <code>--default-index</code>를 사용하세요) Python 패키지 인덱스의 URL입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--extra-index-url</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>UV_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tree--invert"><a href="#uv-tree--invert"><code>--invert</code></a>, <code>--reverse</code></dt><dd><p>주어진 패키지의 역방향 의존성을 표시합니다. 이 플래그는 트리를 뒤집어 주어진 패키지에 의존하는 패키지를 표시합니다.</p>
</dd><dt id="uv-tree--keyring-provider"><a href="#uv-tree--keyring-provider"><code>--keyring-provider</code></a> <i>keyring-provider</i></dt><dd><p>인덱스 URL 인증에 <code>keyring</code> 사용을 시도합니다.</p>
<p>현재는 <code>--keyring-provider subprocess</code>만 지원하며, 이는 uv가 <code>keyring</code> CLI를 사용하여 인증을 처리하도록 구성합니다.</p>
<p>기본값은 <code>disabled</code>입니다.</p>
<p><code>UV_KEYRING_PROVIDER</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disabled</code>:  자격 증명 조회에 keyring을 사용하지 않습니다.</li>
<li><code>subprocess</code>:  자격 증명 조회에 <code>keyring</code> 명령을 사용합니다.</li>
</ul></dd><dt id="uv-tree--link-mode"><a href="#uv-tree--link-mode"><code>--link-mode</code></a> <i>link-mode</i></dt><dd><p>전역 캐시에서 패키지를 설치할 때 사용할 방법입니다.</p>
<p>이 옵션은 소스 배포판을 빌드할 때만 사용됩니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>clone</code>(Copy-on-Write라고도 함)이고, Windows에서는 <code>hardlink</code>입니다.</p>
<p>경고: 심볼릭 링크 링크 모드는 캐시와 대상 환경을 긴밀하게 결합하므로 사용을 권장하지 않습니다. 예를 들어 캐시를 비우면(<code>uv cache clean</code>) 기반이 되는 소스 파일이 제거되어 설치된 모든 패키지가 깨집니다. 심볼릭 링크는 주의해서 사용하세요.</p>
<p><code>UV_LINK_MODE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>clone</code>:  소스의 패키지를 대상으로 클론(즉, copy-on-write)합니다.</li>
<li><code>copy</code>:  소스의 패키지를 대상으로 복사합니다.</li>
<li><code>hardlink</code>:  소스의 패키지를 대상으로 하드 링크합니다.</li>
<li><code>symlink</code>:  소스의 패키지를 대상으로 심볼릭 링크합니다.</li>
</ul></dd><dt id="uv-tree--locked"><a href="#uv-tree--locked"><code>--locked</code></a></dt><dd><p><code>uv.lock</code>이 변경되지 않은 상태로 유지되는지 확인합니다 [env: UV_LOCKED=]</p>
<p>잠금 파일이 최신 상태여야 합니다. 잠금 파일이 없거나 업데이트해야 하면 uv는 오류와 함께 종료됩니다.</p>
</dd><dt id="uv-tree--managed-python"><a href="#uv-tree--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-tree--no-binary"><a href="#uv-tree--no-binary"><code>--no-binary</code></a></dt><dd><p>미리 빌드된 wheel을 설치하지 않습니다.</p>
<p>주어진 패키지는 소스에서 빌드되어 설치됩니다. 리졸버는 가능한 경우 패키지 메타데이터를 추출하기 위해 여전히 미리 빌드된 wheel을 사용합니다.</p>
<p><code>UV_NO_BINARY</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tree--no-binary-package"><a href="#uv-tree--no-binary-package"><code>--no-binary-package</code></a> <i>no-binary-package</i></dt><dd><p>특정 패키지에 대해 미리 빌드된 wheel을 설치하지 않습니다 [env: <code>UV_NO_BINARY_PACKAGE</code>=]</p>
<p>패키지 이름은 환경과 구성의 목록에 추가됩니다. 그 목록과 명령줄에서 앞서 지정한 패키지 이름을 지우려면 <code>:none:</code>을 사용하세요.</p>
</dd><dt id="uv-tree--no-build"><a href="#uv-tree--no-build"><code>--no-build</code></a></dt><dd><p>소스 배포판을 빌드하지 않습니다.</p>
<p>활성화하면 uv는 이전에 빌드한 소스 배포판의 캐시된 wheel을 재사용하지만, 소스 배포판을 빌드해야 하는 작업은 오류와 함께 종료됩니다. 워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다. 또한 uv는 편집 가능한 요구 사항도 계속 빌드하며, 해당 빌드 백엔드는 임의의 Python 코드를 실행할 수 있습니다.</p>
<p><code>UV_NO_BUILD</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tree--no-build-isolation"><a href="#uv-tree--no-build-isolation"><code>--no-build-isolation</code></a></dt><dd><p>소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
<p><code>UV_NO_BUILD_ISOLATION</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tree--no-build-isolation-package"><a href="#uv-tree--no-build-isolation-package"><code>--no-build-isolation-package</code></a> <i>no-build-isolation-package</i></dt><dd><p>특정 패키지의 소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 해당 패키지의 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
</dd><dt id="uv-tree--no-build-package"><a href="#uv-tree--no-build-package"><code>--no-build-package</code></a> <i>no-build-package</i></dt><dd><p>특정 패키지의 소스 배포판을 빌드하지 않습니다 [env: <code>UV_NO_BUILD_PACKAGE</code>=]</p>
<p>워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다.</p>
<p>패키지 이름은 환경과 구성의 목록에 추가됩니다. 그 목록과 명령줄에서 앞서 지정한 패키지 이름을 지우려면 <code>:none:</code>을 사용하세요.</p>
</dd><dt id="uv-tree--no-cache"><a href="#uv-tree--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tree--no-config"><a href="#uv-tree--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tree--no-dedupe"><a href="#uv-tree--no-dedupe"><code>--no-dedupe</code></a></dt><dd><p>반복되는 의존성의 중복을 제거하지 않습니다. 일반적으로 패키지의 의존성이 이미 표시되었다면 이후에 다시 나타날 때는 의존성을 다시 표시하지 않고, 이미 표시되었음을 나타내는 (*)를 붙입니다. 이 플래그를 사용하면 그러한 중복이 반복해서 표시됩니다.</p>
</dd><dt id="uv-tree--no-default-groups"><a href="#uv-tree--no-default-groups"><code>--no-default-groups</code></a></dt><dd><p>기본 의존성 그룹을 무시합니다.</p>
<p>uv는 기본적으로 <code>tool.uv.default-groups</code>에 정의된 그룹을 포함합니다. 이 옵션은 이를 비활성화하지만, <code>--group</code>으로 특정 그룹을 여전히 포함할 수 있습니다.</p>
<p><code>UV_NO_DEFAULT_GROUPS</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tree--no-dev"><a href="#uv-tree--no-dev"><code>--no-dev</code></a></dt><dd><p>개발 의존성 그룹을 비활성화합니다 [env: UV_NO_DEV=]</p>
<p>이 옵션은 <code>--no-group dev</code>의 별칭입니다. 대신 모든 기본 그룹을 비활성화하려면 <code>--no-default-groups</code>를 참고하세요.</p>
<p>이 옵션은 프로젝트에서 실행할 때만 사용할 수 있습니다.</p>
</dd><dt id="uv-tree--no-group"><a href="#uv-tree--no-group"><code>--no-group</code></a> <i>no-group</i></dt><dd><p>지정한 의존성 그룹을 비활성화합니다 [env: <code>UV_NO_GROUP</code>=]</p>
<p>이 옵션은 항상 기본 그룹, <code>--all-groups</code>, <code>--group</code>보다 우선합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-tree--no-index"><a href="#uv-tree--no-index"><code>--no-index</code></a></dt><dd><p>레지스트리 인덱스(예: PyPI)를 무시하고, 대신 직접 URL 의존성과 <code>--find-links</code>로 제공한 의존성에 의존합니다.</p>
</dd><dt id="uv-tree--no-managed-python"><a href="#uv-tree--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-tree--no-progress"><a href="#uv-tree--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-tree--no-python-downloads"><a href="#uv-tree--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-tree--no-require-build-hashes"><a href="#uv-tree--no-require-build-hashes"><code>--no-require-build-hashes</code></a></dt><dd><p>모든 빌드 의존성에 해시를 요구하지는 않습니다.</p>
</dd><dt id="uv-tree--no-sources"><a href="#uv-tree--no-sources"><code>--no-sources</code></a></dt><dd><p>의존성을 해석할 때 <code>tool.uv.sources</code> 테이블을 무시합니다. 워크스페이스, Git, URL 또는 로컬 경로 소스를 사용하는 대신 표준을 준수하는 게시 가능한 패키지 메타데이터를 기준으로 잠그는 데 사용합니다.</p>
<p><code>UV_NO_SOURCES</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tree--no-sources-package"><a href="#uv-tree--no-sources-package"><code>--no-sources-package</code></a> <i>no-sources-package</i></dt><dd><p>지정한 패키지에 대해 <code>tool.uv.sources</code> 테이블의 소스를 사용하지 않습니다 [env: <code>UV_NO_SOURCES_PACKAGE</code>=]</p>
</dd><dt id="uv-tree--offline"><a href="#uv-tree--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-tree--only-dev"><a href="#uv-tree--only-dev"><code>--only-dev</code></a></dt><dd><p>개발 의존성 그룹만 포함합니다.</p>
<p>프로젝트와 그 의존성은 생략됩니다.</p>
<p>이 옵션은 <code>--only-group dev</code>의 별칭입니다. <code>--no-default-groups</code>를 함께 적용합니다.</p>
</dd><dt id="uv-tree--only-group"><a href="#uv-tree--only-group"><code>--only-group</code></a> <i>only-group</i></dt><dd><p>지정한 의존성 그룹의 의존성만 포함합니다.</p>
<p>프로젝트와 그 의존성은 생략됩니다.</p>
<p>여러 번 지정할 수 있습니다. <code>--no-default-groups</code>를 함께 적용합니다.</p>
</dd><dt id="uv-tree--outdated"><a href="#uv-tree--outdated"><code>--outdated</code></a></dt><dd><p>트리에 있는 각 패키지의 사용 가능한 최신 버전을 표시합니다.</p>
</dd><dt id="uv-tree--package"><a href="#uv-tree--package"><code>--package</code></a> <i>package</i></dt><dd><p>지정한 패키지만 표시합니다.</p>
</dd><dt id="uv-tree--prerelease"><a href="#uv-tree--prerelease"><code>--prerelease</code></a> <i>prerelease</i></dt><dd><p>사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 안정 버전 후보를 선호하며, 활성 제약 조건을 충족하는 모든 안정 버전 후보가 거부된 뒤에만 사전 릴리스로 대체합니다(<code>if-necessary</code>).</p>
<p><code>UV_PRERELEASE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disallow</code>:  모든 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>allow</code>:  모든 사전 릴리스 버전을 허용합니다.</li>
<li><code>if-necessary</code>:  안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다.</li>
<li><code>explicit</code>:  명시적인 사전 릴리스 지정자가 있는 직접 관리하는(first-party) 패키지에 대해 안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다. 다른 모든 패키지에는 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>if-necessary-or-explicit</code>:  <code>if-necessary</code>의 사용 중단된 별칭입니다.</li>
</ul></dd><dt id="uv-tree--prerelease-package"><a href="#uv-tree--prerelease-package"><code>--prerelease-package</code></a> <i>prerelease-package</i></dt><dd><p>특정 패키지의 사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p><code>PACKAGE=MODE</code> 형식의 패키지와 모드 쌍을 받습니다. 여기서 <code>MODE</code>는 <code>--prerelease</code>가 받는 모든 값입니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-tree--project"><a href="#uv-tree--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tree--prune"><a href="#uv-tree--prune"><code>--prune</code></a> <i>prune</i></dt><dd><p>의존성 트리의 표시에서 주어진 패키지를 가지치기합니다.</p>
</dd><dt id="uv-tree--python"><a href="#uv-tree--python"><code>--python</code></a>, <code>-p</code> <i>python</i></dt><dd><p>잠금과 필터링에 사용할 Python 인터프리터입니다.</p>
<p>기본적으로 트리는 Python 인터프리터가 보고하는 플랫폼에 맞게 필터링됩니다. 모든 플랫폼의 트리를 표시하려면 <code>--universal</code>을 사용하고, 마커의 일부를 재정의하려면 <code>--python-version</code> 또는 <code>--python-platform</code>을 사용하세요.</p>
<p>Python 검색과 지원되는 요청 형식에 대한 자세한 내용은 <a href="#uv-python">uv python</a>을 참고하세요.</p>
<p><code>UV_PYTHON</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tree--python-platform"><a href="#uv-tree--python-platform"><code>--python-platform</code></a> <i>python-platform</i></dt><dd><p>트리를 필터링할 때 사용할 플랫폼입니다.</p>
<p>예를 들어 Windows에 설치할 때 포함될 의존성을 표시하려면 <code>--platform windows</code>를 전달하세요.</p>
<p><code>x86_64-unknown-linux-gnu</code> 또는 <code>aarch64-apple-darwin</code>처럼 대상 플랫폼을 CPU, 공급업체, 운영 체제 이름으로 설명하는 문자열인 &quot;타깃 트리플(target triple)&quot;로 나타냅니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>windows</code>:  Windows의 기본 타깃인 <code>x86_64-pc-windows-msvc</code>의 별칭입니다.</li>
<li><code>linux</code>:  Linux의 기본 타깃인 <code>x86_64-unknown-linux-gnu</code>의 별칭입니다.</li>
<li><code>macos</code>:  macOS의 기본 타깃인 <code>aarch64-apple-darwin</code>의 별칭입니다.</li>
<li><code>x86_64-pc-windows-msvc</code>:  64비트 x86 Windows 타깃입니다.</li>
<li><code>aarch64-pc-windows-msvc</code>:  ARM64 Windows 타깃입니다.</li>
<li><code>i686-pc-windows-msvc</code>:  32비트 x86 Windows 타깃입니다.</li>
<li><code>x86_64-unknown-linux-gnu</code>:  x86 Linux 타깃입니다. <code>x86_64-manylinux_2_28</code>과 동일합니다.</li>
<li><code>aarch64-apple-darwin</code>:  Apple Silicon 기기에서 볼 수 있는 ARM 기반 macOS 타깃입니다.</li>
<li><code>x86_64-apple-darwin</code>:  x86 macOS 타깃입니다.</li>
<li><code>aarch64-unknown-linux-gnu</code>:  ARM64 Linux 타깃입니다. <code>aarch64-manylinux_2_28</code>과 동일합니다.</li>
<li><code>aarch64-unknown-linux-musl</code>:  ARM64 Linux 타깃입니다.</li>
<li><code>x86_64-unknown-linux-musl</code>:  <code>x86_64</code> Linux 타깃입니다.</li>
<li><code>riscv64-unknown-linux</code>:  RISCV64 Linux 타깃입니다.</li>
<li><code>x86_64-manylinux2014</code>:  <code>manylinux2014</code> 플랫폼용 <code>x86_64</code> 타깃입니다. <code>x86_64-manylinux_2_17</code>과 동일합니다.</li>
<li><code>x86_64-manylinux_2_17</code>:  <code>manylinux_2_17</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_28</code>:  <code>manylinux_2_28</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_31</code>:  <code>manylinux_2_31</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_32</code>:  <code>manylinux_2_32</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_33</code>:  <code>manylinux_2_33</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_34</code>:  <code>manylinux_2_34</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_35</code>:  <code>manylinux_2_35</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_36</code>:  <code>manylinux_2_36</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_37</code>:  <code>manylinux_2_37</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_38</code>:  <code>manylinux_2_38</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_39</code>:  <code>manylinux_2_39</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_40</code>:  <code>manylinux_2_40</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>aarch64-manylinux2014</code>:  <code>manylinux2014</code> 플랫폼용 ARM64 타깃입니다. <code>aarch64-manylinux_2_17</code>과 동일합니다.</li>
<li><code>aarch64-manylinux_2_17</code>:  <code>manylinux_2_17</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_28</code>:  <code>manylinux_2_28</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_31</code>:  <code>manylinux_2_31</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_32</code>:  <code>manylinux_2_32</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_33</code>:  <code>manylinux_2_33</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_34</code>:  <code>manylinux_2_34</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_35</code>:  <code>manylinux_2_35</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_36</code>:  <code>manylinux_2_36</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_37</code>:  <code>manylinux_2_37</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_38</code>:  <code>manylinux_2_38</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_39</code>:  <code>manylinux_2_39</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_40</code>:  <code>manylinux_2_40</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-linux-android</code>:  ARM64 Android 타깃입니다.</li>
<li><code>x86_64-linux-android</code>:  <code>x86_64</code> Android 타깃입니다.</li>
<li><code>wasm32-pyodide2024</code>:  Pyodide 2024 플랫폼을 사용하는 wasm32 타깃입니다. Python 3.12와 함께 사용하기 위한 것입니다. <a href="https://pyodide.org/en/stable/development/abi/312.html">https://pyodide.org/en/stable/development/abi/312.html</a>을 참고하세요.</li>
<li><code>wasm32-pyodide2025</code>:  Pyodide 2025 플랫폼을 사용하는 wasm32 타깃입니다. Python 3.13과 함께 사용하기 위한 것입니다. <a href="https://pyodide.org/en/stable/development/abi/313.html">https://pyodide.org/en/stable/development/abi/313.html</a>을 참고하세요.</li>
<li><code>wasm32-pyemscripten_2026_0</code>:  <code>pyemscripten_2026_0</code> 플랫폼을 사용하는 wasm32 타깃입니다. Python 3.14와 함께 사용하기 위한 것입니다. <a href="https://pyodide.org/en/stable/development/abi/314.html">https://pyodide.org/en/stable/development/abi/314.html</a>을 참고하세요.</li>
<li><code>arm64-apple-ios</code>:  iOS 기기용 ARM64 타깃입니다.</li>
<li><code>arm64-apple-ios-simulator</code>:  iOS 시뮬레이터용 ARM64 타깃입니다.</li>
<li><code>x86_64-apple-ios-simulator</code>:  iOS 시뮬레이터용 <code>x86_64</code> 타깃입니다.</li>
</ul></dd><dt id="uv-tree--python-version"><a href="#uv-tree--python-version"><code>--python-version</code></a> <i>python-version</i></dt><dd><p>트리를 필터링할 때 사용할 Python 버전입니다.</p>
<p>예를 들어 Python 3.10에 설치할 때 포함될 의존성을 표시하려면 <code>--python-version 3.10</code>을 전달하세요.</p>
<p>기본값은 검색된 Python 인터프리터의 버전입니다.</p>
</dd><dt id="uv-tree--quiet"><a href="#uv-tree--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-tree--require-build-hashes"><a href="#uv-tree--require-build-hashes"><code>--require-build-hashes</code></a></dt><dd><p>모든 빌드 의존성에 해시를 요구합니다.</p>
<p>해시는 <code>tool.uv.build-constraint-dependencies</code> 또는 <code>build-system.requires</code>의 URL 프래그먼트(예: <code>#sha256=...</code>)로 제공할 수 있습니다. 런타임 의존성에는 해시를 요구하지 않습니다.</p>
<p>이 옵션은 <code>--require-hashes</code>와 별개입니다. 그 옵션은 <code>uv pip</code> 설치에서는 런타임 요구 사항에 적용되고, <code>uv build</code>에서는 명령줄 빌드 제약 조건에 적용됩니다.</p>
<p>번들로 포함된 <code>uv_build</code> 백엔드는 uv 실행 파일의 일부이므로 uv가 이를 사용할 때는 해시가 필요하지 않습니다. 빌드 격리를 비활성화하면 빌드 의존성이 이미 설치되어 있어야 하며 그 해시는 확인하지 않습니다.</p>
</dd><dt id="uv-tree--resolution"><a href="#uv-tree--resolution"><code>--resolution</code></a> <i>resolution</i></dt><dd><p>주어진 패키지 요구 사항에 대해 호환되는 여러 버전 중에서 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 각 패키지의 호환되는 최신 버전을 사용합니다(<code>highest</code>).</p>
<p><code>UV_RESOLUTION</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>highest</code>:  각 패키지의 호환되는 가장 높은 버전으로 해석합니다.</li>
<li><code>lowest</code>:  각 패키지의 호환되는 가장 낮은 버전으로 해석합니다.</li>
<li><code>lowest-direct</code>:  직접 의존성은 호환되는 가장 낮은 버전으로, 전이 의존성은 호환되는 가장 높은 버전으로 해석합니다.</li>
</ul></dd><dt id="uv-tree--script"><a href="#uv-tree--script"><code>--script</code></a> <i>script</i></dt><dd><p>현재 프로젝트가 아니라 지정한 PEP 723 Python 스크립트의 의존성 트리를 표시합니다.</p>
<p>지정하면 uv는 PEP 723에 따라 스크립트의 인라인 메타데이터 테이블을 기반으로 의존성을 해석합니다.</p>
</dd><dt id="uv-tree--show-sizes"><a href="#uv-tree--show-sizes"><code>--show-sizes</code></a></dt><dd><p>트리에 있는 패키지의 압축된 wheel 크기를 표시합니다.</p>
</dd><dt id="uv-tree--system-certs"><a href="#uv-tree--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-tree--tls-ca-store"><a href="#uv-tree--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-tree--universal"><a href="#uv-tree--universal"><code>--universal</code></a></dt><dd><p>플랫폼에 독립적인 의존성 트리를 표시합니다.</p>
<p>현재 환경과 관련된 버전만 필터링하지 않고, 모든 Python 버전과 플랫폼에 대해 해석된 패키지 버전을 표시합니다.</p>
<p>각 패키지에 대해 여러 버전이 표시될 수 있습니다.</p>
</dd><dt id="uv-tree--upgrade"><a href="#uv-tree--upgrade"><code>--upgrade</code></a>, <code>-U</code></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 패키지 업그레이드를 허용합니다. <code>--refresh</code>를 함께 적용합니다.</p>
</dd><dt id="uv-tree--upgrade-group"><a href="#uv-tree--upgrade-group"><code>--upgrade-group</code></a> <i>upgrade-group</i></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 의존성 그룹에 있는 모든 패키지의 업그레이드를 허용합니다.</p>
</dd><dt id="uv-tree--upgrade-package"><a href="#uv-tree--upgrade-package"><code>--upgrade-package</code></a>, <code>-P</code> <i>upgrade-package</i></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 특정 패키지의 업그레이드를 허용합니다. <code>--refresh-package</code>를 함께 적용합니다.</p>
</dd><dt id="uv-tree--verbose"><a href="#uv-tree--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

## uv format

프로젝트의 Python 코드를 포맷합니다.

Ruff 포매터를 사용하여 Python 코드를 포맷합니다. 기본적으로 프로젝트의 모든 Python 파일을 포맷합니다. 이 명령은 프로젝트 루트에서 `ruff format`을 실행하는 것과 동작이 같습니다.

파일을 수정하지 않고 포맷되어 있는지 확인하려면 `--check`를 사용하세요. 포맷 변경 사항의 diff를 보려면 `--diff`를 사용하세요.

`--` 뒤에 추가 인수를 적어 Ruff에 전달할 수 있습니다.

<h3 class="cli-reference">사용법</h3>

```
uv format [OPTIONS] [-- <EXTRA_ARGS>...]
```

<h3 class="cli-reference">인수</h3>

<dl class="cli-reference"><dt id="uv-format--extra_args"><a href="#uv-format--extra_args"><code>EXTRA_ARGS</code></a></dt><dd><p>Ruff에 전달할 추가 인수입니다.</p>
<p>예를 들어 줄 길이를 설정하려면 <code>uv format -- --line-length 100</code>을, 특정 파일을 포맷하려면 <code>uv format -- src/module/foo.py</code>를 사용하세요.</p>
</dd></dl>

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-format--allow-insecure-host"><a href="#uv-format--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-format--cache-dir"><a href="#uv-format--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-format--check"><a href="#uv-format--check"><code>--check</code></a></dt><dd><p>변경 사항을 적용하지 않고 파일이 포맷되어 있는지 확인합니다.</p>
</dd><dt id="uv-format--color"><a href="#uv-format--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-format--config-file"><a href="#uv-format--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-format--diff"><a href="#uv-format--diff"><code>--diff</code></a></dt><dd><p>포맷 변경 사항을 적용하지 않고 diff를 표시합니다.</p>
<p><code>--check</code>를 함께 적용합니다.</p>
</dd><dt id="uv-format--directory"><a href="#uv-format--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-format--exclude-newer"><a href="#uv-format--exclude-newer"><code>--exclude-newer</code></a> <i>exclude-newer</i></dt><dd><p>후보 Ruff 버전을 주어진 날짜 이전에 릴리스된 것으로 제한합니다.</p>
<p><a href="https://www.rfc-editor.org/rfc/rfc3339.html">RFC 3339</a>의 상위 집합(예: <code>2006-12-02T02:07:43Z</code>) 또는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>)와, &quot;현재&quot;를 기준으로 한 기간(예: <code>-1 week</code>)을 받습니다.</p>
<p><code>exclude-newer</code>를 비활성화하려면 <code>false</code>를 사용하세요.</p>
<p><code>UV_EXCLUDE_NEWER</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-format--help"><a href="#uv-format--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-format--managed-python"><a href="#uv-format--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-format--no-cache"><a href="#uv-format--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-format--no-config"><a href="#uv-format--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-format--no-managed-python"><a href="#uv-format--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-format--no-progress"><a href="#uv-format--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-format--no-project"><a href="#uv-format--no-project"><code>--no-project</code></a></dt><dd><p>프로젝트나 워크스페이스를 검색하지 않습니다.</p>
<p>현재 프로젝트의 컨텍스트가 아니라 현재 디렉터리의 컨텍스트에서 포매터를 실행합니다. 현재 디렉터리가 프로젝트가 아닐 때 유용합니다.</p>
<p><code>UV_NO_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-format--no-python-downloads"><a href="#uv-format--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-format--offline"><a href="#uv-format--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-format--project"><a href="#uv-format--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-format--quiet"><a href="#uv-format--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-format--system-certs"><a href="#uv-format--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-format--tls-ca-store"><a href="#uv-format--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-format--verbose"><a href="#uv-format--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd><dt id="uv-format--version"><a href="#uv-format--version"><code>--version</code></a> <i>version</i></dt><dd><p>포맷에 사용할 Ruff의 버전입니다.</p>
<p>정확한 고정 버전으로 취급되는 버전(예: <code>0.8.2</code>), 버전 지정자(예: <code>&gt;=0.8.0</code>) 또는 사용 가능한 최신 버전을 사용하는 <code>latest</code>를 받습니다.</p>
<p>기본적으로 제한된 범위의 Ruff 버전을 사용합니다(예: <code>&gt;=0.15,&lt;0.16</code>).</p>
</dd></dl>

## uv check

프로젝트에서 검사를 실행합니다.

현재는 ty를 사용하여 Python 코드의 타입을 검사합니다. 기본적으로 프로젝트의 모든 Python 파일을 검사합니다.

타입 검사 오류에 안전한 수정을 적용하려면 `--fix`를 사용하세요.

<h3 class="cli-reference">사용법</h3>

```
uv check [OPTIONS]
```

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-check--all-extras"><a href="#uv-check--all-extras"><code>--all-extras</code></a></dt><dd><p>모든 선택적 의존성을 포함합니다.</p>
<p><code>tool.uv.conflicts</code>에 둘 이상의 extra가 충돌하는 것으로 선언되어 있으면 이 플래그를 사용할 때 항상 오류가 발생합니다.</p>
<p>모든 선택적 의존성은 항상 해석 결과에 포함되며, 이 옵션은 설치할 패키지의 선택에만 영향을 미칩니다.</p>
</dd><dt id="uv-check--all-groups"><a href="#uv-check--all-groups"><code>--all-groups</code></a></dt><dd><p>모든 의존성 그룹의 의존성을 포함합니다.</p>
<p><code>--no-group</code>을 사용하여 특정 그룹을 제외할 수 있습니다.</p>
</dd><dt id="uv-check--all-packages"><a href="#uv-check--all-packages"><code>--all-packages</code></a></dt><dd><p>워크스페이스의 모든 패키지를 검사합니다.</p>
<p>워크스페이스의 환경이 모든 워크스페이스 멤버를 포함하도록 동기화되고, 모든 멤버의 파일이 검사됩니다.</p>
</dd><dt id="uv-check--allow-insecure-host"><a href="#uv-check--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-check--cache-dir"><a href="#uv-check--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-check--color"><a href="#uv-check--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-check--compile-bytecode"><a href="#uv-check--compile-bytecode"><code>--compile-bytecode</code></a>, <code>--compile</code></dt><dd><p>설치 후 Python 파일을 바이트코드로 컴파일합니다.</p>
<p>기본적으로 uv는 Python(<code>.py</code>) 파일을 바이트코드(<code>__pycache__/*.pyc</code>)로 컴파일하지 않으며, 대신 모듈을 처음 임포트할 때 지연 방식으로 컴파일이 수행됩니다. CLI 애플리케이션이나 Docker 컨테이너처럼 시작 시간이 중요한 사용 사례에서는 이 옵션을 활성화하여 설치 시간이 길어지는 대신 시작 시간을 줄일 수 있습니다.</p>
<p>활성화하면 설치 작업(예: <code>uv pip install</code>)은 설치되거나 다시 설치된 Python 파일을 컴파일합니다. 동기화 작업을 수행하는 명령(예: <code>uv sync</code> 또는 <code>uv run</code>)은 수정되지 않는 패키지를 포함하여 site-packages 디렉터리 전체를 처리합니다.</p>
<p><code>UV_COMPILE_BYTECODE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-check--config-file"><a href="#uv-check--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-check--config-setting"><a href="#uv-check--config-setting"><code>--config-setting</code></a>, <code>--config-settings</code>, <code>-C</code> <i>config-setting</i></dt><dd><p>PEP 517 빌드 백엔드에 전달할 설정으로, <code>KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-check--config-settings-package"><a href="#uv-check--config-settings-package"><code>--config-settings-package</code></a>, <code>--config-settings-package</code> <i>config-settings-package</i></dt><dd><p>특정 패키지의 PEP 517 빌드 백엔드에 전달할 설정으로, <code>PACKAGE:KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-check--default-index"><a href="#uv-check--default-index"><code>--default-index</code></a> <i>default-index</i></dt><dd><p>기본 패키지 인덱스입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--index</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p><code>UV_DEFAULT_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-check--directory"><a href="#uv-check--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-check--exclude-newer"><a href="#uv-check--exclude-newer"><code>--exclude-newer</code></a> <i>exclude-newer</i></dt><dd><p>후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p>날짜는 패키지 버전의 릴리스 날짜가 아니라 각 개별 배포 아티팩트의 업로드 시각(즉, 각 파일이 패키지 인덱스에 업로드된 시각)과 비교합니다.</p>
<p>RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)을 받습니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p><code>exclude-newer</code>를 비활성화하려면 <code>false</code>를 사용하세요.</p>
<p><code>UV_EXCLUDE_NEWER</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-check--exclude-newer-package"><a href="#uv-check--exclude-newer-package"><code>--exclude-newer-package</code></a> <i>exclude-newer-package</i></dt><dd><p>특정 패키지에 대해 후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p><code>PACKAGE=DATE</code> 형식의 패키지와 날짜 쌍을 받습니다. 여기서 <code>DATE</code>는 RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)입니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-check--extra"><a href="#uv-check--extra"><code>--extra</code></a> <i>extra</i></dt><dd><p>지정한 extra 이름의 선택적 의존성을 포함합니다.</p>
<p>두 번 이상 지정할 수 있습니다.</p>
<p><code>tool.uv.conflicts</code>에 나타나는 extra나 그룹을 여러 개 지정하면 uv는 오류를 보고합니다.</p>
<p>모든 선택적 의존성은 항상 해석 결과에 포함되며, 이 옵션은 설치할 패키지의 선택에만 영향을 미칩니다.</p>
</dd><dt id="uv-check--extra-index-url"><a href="#uv-check--extra-index-url"><code>--extra-index-url</code></a> <i>extra-index-url</i></dt><dd><p>(사용 중단: 대신 <code>--index</code>를 사용하세요) <code>--index-url</code>에 더해 사용할 추가 패키지 인덱스 URL입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--index-url</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--extra-index-url</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>UV_EXTRA_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-check--find-links"><a href="#uv-check--find-links"><code>--find-links</code></a>, <code>-f</code> <i>find-links</i></dt><dd><p>레지스트리 인덱스에서 찾은 배포판 외에 후보 배포판을 검색할 위치입니다.</p>
<p>경로인 경우 대상은 최상위 수준에 wheel 파일(<code>.whl</code>) 또는 소스 배포판(예: <code>.tar.gz</code> 또는 <code>.zip</code>) 형태의 패키지를 포함하는 디렉터리여야 합니다.</p>
<p>URL인 경우 페이지는 위에서 설명한 형식을 따르는 패키지 파일 링크의 단순 목록을 포함해야 합니다.</p>
<p><code>UV_FIND_LINKS</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-check--fix"><a href="#uv-check--fix"><code>--fix</code></a></dt><dd><p>타입 검사 오류를 해결하기 위해 안전한 수정을 적용합니다.</p>
</dd><dt id="uv-check--fork-strategy"><a href="#uv-check--fork-strategy"><code>--fork-strategy</code></a> <i>fork-strategy</i></dt><dd><p>Python 버전과 플랫폼에 걸쳐 주어진 패키지의 여러 버전을 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 지원되는 각 Python 버전(<code>requires-python</code>)에 대해 각 패키지의 최신 버전을 선택하도록 최적화하면서, 플랫폼에 걸쳐 선택되는 버전의 수를 최소화합니다.</p>
<p><code>fewest</code>에서는 uv가 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환되는 이전 버전을 선호하여 각 패키지에 대해 선택되는 버전의 수를 최소화합니다.</p>
<p><code>UV_FORK_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>fewest</code>:  각 패키지에 대해 가장 적은 수의 버전을 선택하도록 최적화합니다. 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환된다면 이전 버전을 선호할 수 있습니다.</li>
<li><code>requires-python</code>:  지원되는 각 Python 버전에 대해 각 패키지의 지원되는 최신 버전을 선택하도록 최적화합니다.</li>
</ul></dd><dt id="uv-check--frozen"><a href="#uv-check--frozen"><code>--frozen</code></a></dt><dd><p><code>uv.lock</code> 파일을 업데이트하지 않고 동기화합니다 [env: UV_FROZEN=]</p>
<p>잠금 파일이 최신 상태인지 확인하는 대신 잠금 파일의 버전을 기준으로 사용합니다. 잠금 파일이 없으면 uv는 오류와 함께 종료됩니다. <code>pyproject.toml</code>에 아직 잠금 파일에 반영되지 않은 의존성 변경이 있으면 그 변경은 환경에 나타나지 않습니다.</p>
</dd><dt id="uv-check--group"><a href="#uv-check--group"><code>--group</code></a> <i>group</i></dt><dd><p>지정한 의존성 그룹의 의존성을 포함합니다.</p>
<p><code>tool.uv.conflicts</code>에 나타나는 extra나 그룹을 여러 개 지정하면 uv는 오류를 보고합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-check--help"><a href="#uv-check--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-check--index"><a href="#uv-check--index"><code>--index</code></a> <i>index</i></dt><dd><p>기본 인덱스에 더해 의존성을 해석할 때 사용할 인덱스입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--default-index</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--index</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p>상대 경로를 인덱스 이름과 구분하려면 Unix에서는 <code>./</code> 또는 <code>../</code>를, Windows에서는 <code>.\\</code>, <code>..\\</code>, <code>./</code> 또는 <code>../</code>를 사용할 수 있습니다.</p>
<p><code>UV_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-check--index-strategy"><a href="#uv-check--index-strategy"><code>--index-strategy</code></a> <i>index-strategy</i></dt><dd><p>여러 인덱스 URL에 대해 해석할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 주어진 패키지를 사용할 수 있는 첫 번째 인덱스에서 멈추고, 해석을 그 첫 번째 인덱스에 있는 것으로 제한합니다(<code>first-index</code>). 이렇게 하면 공격자가 같은 이름의 악성 패키지를 다른 인덱스에 업로드하는 &quot;의존성 혼동(dependency confusion)&quot; 공격을 방지합니다.</p>
<p><code>UV_INDEX_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>first-index</code>:  주어진 패키지 이름에 일치하는 항목을 반환하는 첫 번째 인덱스의 결과만 사용합니다.</li>
<li><code>unsafe-first-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하되, 첫 번째 인덱스의 버전을 모두 소진한 뒤 다음 인덱스로 넘어갑니다.</li>
<li><code>unsafe-best-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하고 발견된 &quot;최선의&quot; 버전을 선호합니다. 패키지 버전이 여러 인덱스에 있으면 첫 번째 인덱스의 항목만 봅니다.</li>
</ul></dd><dt id="uv-check--index-url"><a href="#uv-check--index-url"><code>--index-url</code></a>, <code>-i</code> <i>index-url</i></dt><dd><p>(사용 중단: 대신 <code>--default-index</code>를 사용하세요) Python 패키지 인덱스의 URL입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--extra-index-url</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>UV_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-check--isolated"><a href="#uv-check--isolated"><code>--isolated</code></a></dt><dd><p>프로젝트 상태를 변경하지 않고 검사를 실행합니다 [env: UV_ISOLATED=]</p>
<p>임시 가상 환경을 사용하며 기존 환경과 프로젝트 잠금 파일은 변경하지 않습니다. 선언된 프로젝트 요구 사항은 해석되어 임시 환경에 설치됩니다.</p>
</dd><dt id="uv-check--keyring-provider"><a href="#uv-check--keyring-provider"><code>--keyring-provider</code></a> <i>keyring-provider</i></dt><dd><p>인덱스 URL 인증에 <code>keyring</code> 사용을 시도합니다.</p>
<p>현재는 <code>--keyring-provider subprocess</code>만 지원하며, 이는 uv가 <code>keyring</code> CLI를 사용하여 인증을 처리하도록 구성합니다.</p>
<p>기본값은 <code>disabled</code>입니다.</p>
<p><code>UV_KEYRING_PROVIDER</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disabled</code>:  자격 증명 조회에 keyring을 사용하지 않습니다.</li>
<li><code>subprocess</code>:  자격 증명 조회에 <code>keyring</code> 명령을 사용합니다.</li>
</ul></dd><dt id="uv-check--link-mode"><a href="#uv-check--link-mode"><code>--link-mode</code></a> <i>link-mode</i></dt><dd><p>전역 캐시에서 패키지를 설치할 때 사용할 방법입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>clone</code>(Copy-on-Write라고도 함)이고, Windows에서는 <code>hardlink</code>입니다.</p>
<p>경고: 심볼릭 링크 링크 모드는 캐시와 대상 환경을 긴밀하게 결합하므로 사용을 권장하지 않습니다. 예를 들어 캐시를 비우면(<code>uv cache clean</code>) 기반이 되는 소스 파일이 제거되어 설치된 모든 패키지가 깨집니다. 심볼릭 링크는 주의해서 사용하세요.</p>
<p><code>UV_LINK_MODE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>clone</code>:  소스의 패키지를 대상으로 클론(즉, copy-on-write)합니다.</li>
<li><code>copy</code>:  소스의 패키지를 대상으로 복사합니다.</li>
<li><code>hardlink</code>:  소스의 패키지를 대상으로 하드 링크합니다.</li>
<li><code>symlink</code>:  소스의 패키지를 대상으로 심볼릭 링크합니다.</li>
</ul></dd><dt id="uv-check--locked"><a href="#uv-check--locked"><code>--locked</code></a></dt><dd><p><code>uv.lock</code>이 변경되지 않은 상태로 유지되는지 확인합니다 [env: UV_LOCKED=]</p>
<p>잠금 파일이 최신 상태여야 합니다. 잠금 파일이 없거나 업데이트해야 하면 uv는 오류와 함께 종료됩니다.</p>
</dd><dt id="uv-check--managed-python"><a href="#uv-check--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-check--no-binary"><a href="#uv-check--no-binary"><code>--no-binary</code></a></dt><dd><p>미리 빌드된 wheel을 설치하지 않습니다.</p>
<p>주어진 패키지는 소스에서 빌드되어 설치됩니다. 리졸버는 가능한 경우 패키지 메타데이터를 추출하기 위해 여전히 미리 빌드된 wheel을 사용합니다.</p>
<p><code>UV_NO_BINARY</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-check--no-binary-package"><a href="#uv-check--no-binary-package"><code>--no-binary-package</code></a> <i>no-binary-package</i></dt><dd><p>특정 패키지에 대해 미리 빌드된 wheel을 설치하지 않습니다 [env: <code>UV_NO_BINARY_PACKAGE</code>=]</p>
<p>패키지 이름은 환경과 구성의 목록에 추가됩니다. 그 목록과 명령줄에서 앞서 지정한 패키지 이름을 지우려면 <code>:none:</code>을 사용하세요.</p>
</dd><dt id="uv-check--no-build"><a href="#uv-check--no-build"><code>--no-build</code></a></dt><dd><p>소스 배포판을 빌드하지 않습니다.</p>
<p>활성화하면 uv는 이전에 빌드한 소스 배포판의 캐시된 wheel을 재사용하지만, 소스 배포판을 빌드해야 하는 작업은 오류와 함께 종료됩니다. 워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다. 또한 uv는 편집 가능한 요구 사항도 계속 빌드하며, 해당 빌드 백엔드는 임의의 Python 코드를 실행할 수 있습니다.</p>
<p><code>UV_NO_BUILD</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-check--no-build-isolation"><a href="#uv-check--no-build-isolation"><code>--no-build-isolation</code></a></dt><dd><p>소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
<p><code>UV_NO_BUILD_ISOLATION</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-check--no-build-isolation-package"><a href="#uv-check--no-build-isolation-package"><code>--no-build-isolation-package</code></a> <i>no-build-isolation-package</i></dt><dd><p>특정 패키지의 소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 해당 패키지의 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
</dd><dt id="uv-check--no-build-package"><a href="#uv-check--no-build-package"><code>--no-build-package</code></a> <i>no-build-package</i></dt><dd><p>특정 패키지의 소스 배포판을 빌드하지 않습니다 [env: <code>UV_NO_BUILD_PACKAGE</code>=]</p>
<p>워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다.</p>
<p>패키지 이름은 환경과 구성의 목록에 추가됩니다. 그 목록과 명령줄에서 앞서 지정한 패키지 이름을 지우려면 <code>:none:</code>을 사용하세요.</p>
</dd><dt id="uv-check--no-cache"><a href="#uv-check--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-check--no-config"><a href="#uv-check--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-check--no-default-groups"><a href="#uv-check--no-default-groups"><code>--no-default-groups</code></a></dt><dd><p>기본 의존성 그룹을 무시합니다.</p>
<p>uv는 기본적으로 <code>tool.uv.default-groups</code>에 정의된 그룹을 포함합니다. 이 옵션은 이를 비활성화하지만, <code>--group</code>으로 특정 그룹을 여전히 포함할 수 있습니다.</p>
<p><code>UV_NO_DEFAULT_GROUPS</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-check--no-dev"><a href="#uv-check--no-dev"><code>--no-dev</code></a></dt><dd><p>개발 의존성 그룹을 비활성화합니다 [env: UV_NO_DEV=]</p>
<p>이 옵션은 <code>--no-group dev</code>의 별칭입니다. 대신 모든 기본 그룹을 비활성화하려면 <code>--no-default-groups</code>를 참고하세요.</p>
<p>이 옵션은 프로젝트에서 실행할 때만 사용할 수 있습니다.</p>
</dd><dt id="uv-check--no-extra"><a href="#uv-check--no-extra"><code>--no-extra</code></a> <i>no-extra</i></dt><dd><p><code>--all-extras</code>를 지정한 경우 지정한 선택적 의존성을 제외합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-check--no-group"><a href="#uv-check--no-group"><code>--no-group</code></a> <i>no-group</i></dt><dd><p>지정한 의존성 그룹을 비활성화합니다 [env: <code>UV_NO_GROUP</code>=]</p>
<p>이 옵션은 항상 기본 그룹, <code>--all-groups</code>, <code>--group</code>보다 우선합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-check--no-index"><a href="#uv-check--no-index"><code>--no-index</code></a></dt><dd><p>레지스트리 인덱스(예: PyPI)를 무시하고, 대신 직접 URL 의존성과 <code>--find-links</code>로 제공한 의존성에 의존합니다.</p>
</dd><dt id="uv-check--no-install-project"><a href="#uv-check--no-install-project"><code>--no-install-project</code></a></dt><dd><p>현재 프로젝트를 설치하지 않습니다 [env: UV_NO_INSTALL_PROJECT=]</p>
<p>기본적으로 현재 프로젝트는 모든 의존성과 함께 환경에 설치됩니다. <code>--no-install-project</code> 옵션은 프로젝트의 의존성은 설치하면서 프로젝트 자체는 제외합니다. 네이티브 확장을 빌드하지 않고 소스 트리에서 프로젝트의 타입을 검사할 수 있을 때 유용합니다.</p>
</dd><dt id="uv-check--no-managed-python"><a href="#uv-check--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-check--no-progress"><a href="#uv-check--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-check--no-project"><a href="#uv-check--no-project"><code>--no-project</code></a></dt><dd><p>프로젝트나 워크스페이스를 검색하지 않습니다.</p>
<p>현재 프로젝트의 컨텍스트가 아니라 현재 디렉터리의 컨텍스트에서 검사를 실행합니다. 현재 디렉터리가 프로젝트가 아닐 때 유용합니다.</p>
<p><code>UV_NO_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-check--no-python-downloads"><a href="#uv-check--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-check--no-require-build-hashes"><a href="#uv-check--no-require-build-hashes"><code>--no-require-build-hashes</code></a></dt><dd><p>모든 빌드 의존성에 해시를 요구하지는 않습니다.</p>
</dd><dt id="uv-check--no-sources"><a href="#uv-check--no-sources"><code>--no-sources</code></a></dt><dd><p>의존성을 해석할 때 <code>tool.uv.sources</code> 테이블을 무시합니다. 워크스페이스, Git, URL 또는 로컬 경로 소스를 사용하는 대신 표준을 준수하는 게시 가능한 패키지 메타데이터를 기준으로 잠그는 데 사용합니다.</p>
<p><code>UV_NO_SOURCES</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-check--no-sources-package"><a href="#uv-check--no-sources-package"><code>--no-sources-package</code></a> <i>no-sources-package</i></dt><dd><p>지정한 패키지에 대해 <code>tool.uv.sources</code> 테이블의 소스를 사용하지 않습니다 [env: <code>UV_NO_SOURCES_PACKAGE</code>=]</p>
</dd><dt id="uv-check--no-sync"><a href="#uv-check--no-sync"><code>--no-sync</code></a></dt><dd><p>가상 환경을 동기화하지 않습니다 [env: UV_NO_SYNC=]</p>
</dd><dt id="uv-check--offline"><a href="#uv-check--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-check--only-dev"><a href="#uv-check--only-dev"><code>--only-dev</code></a></dt><dd><p>개발 의존성 그룹만 포함합니다.</p>
<p>프로젝트와 그 의존성은 생략됩니다.</p>
<p>이 옵션은 <code>--only-group dev</code>의 별칭입니다. <code>--no-default-groups</code>를 함께 적용합니다.</p>
</dd><dt id="uv-check--only-group"><a href="#uv-check--only-group"><code>--only-group</code></a> <i>only-group</i></dt><dd><p>지정한 의존성 그룹의 의존성만 포함합니다.</p>
<p>프로젝트와 그 의존성은 생략됩니다.</p>
<p>여러 번 지정할 수 있습니다. <code>--no-default-groups</code>를 함께 적용합니다.</p>
</dd><dt id="uv-check--package"><a href="#uv-check--package"><code>--package</code></a> <i>package</i></dt><dd><p>워크스페이스의 특정 패키지를 검사합니다.</p>
<p>워크스페이스의 환경이 선택한 멤버와 그 의존성을 포함하도록 동기화됩니다. 선택한 멤버가 소유한 파일만 검사됩니다.</p>
</dd><dt id="uv-check--prerelease"><a href="#uv-check--prerelease"><code>--prerelease</code></a> <i>prerelease</i></dt><dd><p>사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 안정 버전 후보를 선호하며, 활성 제약 조건을 충족하는 모든 안정 버전 후보가 거부된 뒤에만 사전 릴리스로 대체합니다(<code>if-necessary</code>).</p>
<p><code>UV_PRERELEASE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disallow</code>:  모든 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>allow</code>:  모든 사전 릴리스 버전을 허용합니다.</li>
<li><code>if-necessary</code>:  안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다.</li>
<li><code>explicit</code>:  명시적인 사전 릴리스 지정자가 있는 직접 관리하는(first-party) 패키지에 대해 안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다. 다른 모든 패키지에는 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>if-necessary-or-explicit</code>:  <code>if-necessary</code>의 사용 중단된 별칭입니다.</li>
</ul></dd><dt id="uv-check--prerelease-package"><a href="#uv-check--prerelease-package"><code>--prerelease-package</code></a> <i>prerelease-package</i></dt><dd><p>특정 패키지의 사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p><code>PACKAGE=MODE</code> 형식의 패키지와 모드 쌍을 받습니다. 여기서 <code>MODE</code>는 <code>--prerelease</code>가 받는 모든 값입니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-check--project"><a href="#uv-check--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-check--python"><a href="#uv-check--python"><code>--python</code></a>, <code>-p</code> <i>python</i></dt><dd><p>프로젝트 환경에 사용할 Python 인터프리터입니다.</p>
<p>기본적으로 프로젝트의 <code>requires-python</code> 제약 조건을 충족하는 첫 번째 인터프리터를 사용합니다.</p>
<p>Python 검색과 요청에 대한 자세한 내용은 <code>uv python</code>을 참고하세요.</p>
<p><code>UV_PYTHON</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-check--quiet"><a href="#uv-check--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-check--refresh"><a href="#uv-check--refresh"><code>--refresh</code></a></dt><dd><p>캐시된 모든 데이터를 새로 고칩니다.</p>
</dd><dt id="uv-check--refresh-package"><a href="#uv-check--refresh-package"><code>--refresh-package</code></a> <i>refresh-package</i></dt><dd><p>특정 패키지의 캐시된 데이터를 새로 고칩니다.</p>
</dd><dt id="uv-check--reinstall"><a href="#uv-check--reinstall"><code>--reinstall</code></a>, <code>--force-reinstall</code></dt><dd><p>이미 설치되어 있는지와 관계없이 모든 패키지를 다시 설치합니다. <code>--refresh</code>를 함께 적용합니다.</p>
</dd><dt id="uv-check--reinstall-package"><a href="#uv-check--reinstall-package"><code>--reinstall-package</code></a> <i>reinstall-package</i></dt><dd><p>이미 설치되어 있는지와 관계없이 특정 패키지를 다시 설치합니다. <code>--refresh-package</code>를 함께 적용합니다.</p>
</dd><dt id="uv-check--require-build-hashes"><a href="#uv-check--require-build-hashes"><code>--require-build-hashes</code></a></dt><dd><p>모든 빌드 의존성에 해시를 요구합니다.</p>
<p>해시는 <code>tool.uv.build-constraint-dependencies</code> 또는 <code>build-system.requires</code>의 URL 프래그먼트(예: <code>#sha256=...</code>)로 제공할 수 있습니다. 런타임 의존성에는 해시를 요구하지 않습니다.</p>
<p>이 옵션은 <code>--require-hashes</code>와 별개입니다. 그 옵션은 <code>uv pip</code> 설치에서는 런타임 요구 사항에 적용되고, <code>uv build</code>에서는 명령줄 빌드 제약 조건에 적용됩니다.</p>
<p>번들로 포함된 <code>uv_build</code> 백엔드는 uv 실행 파일의 일부이므로 uv가 이를 사용할 때는 해시가 필요하지 않습니다. 빌드 격리를 비활성화하면 빌드 의존성이 이미 설치되어 있어야 하며 그 해시는 확인하지 않습니다.</p>
</dd><dt id="uv-check--resolution"><a href="#uv-check--resolution"><code>--resolution</code></a> <i>resolution</i></dt><dd><p>주어진 패키지 요구 사항에 대해 호환되는 여러 버전 중에서 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 각 패키지의 호환되는 최신 버전을 사용합니다(<code>highest</code>).</p>
<p><code>UV_RESOLUTION</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>highest</code>:  각 패키지의 호환되는 가장 높은 버전으로 해석합니다.</li>
<li><code>lowest</code>:  각 패키지의 호환되는 가장 낮은 버전으로 해석합니다.</li>
<li><code>lowest-direct</code>:  직접 의존성은 호환되는 가장 낮은 버전으로, 전이 의존성은 호환되는 가장 높은 버전으로 해석합니다.</li>
</ul></dd><dt id="uv-check--script"><a href="#uv-check--script"><code>--script</code></a> <i>script</i></dt><dd><p>현재 프로젝트가 아니라 지정한 PEP 723 Python 스크립트에 대해 검사를 실행합니다.</p>
<p>지정하면 uv는 PEP 723에 따라 스크립트의 인라인 메타데이터 테이블을 기반으로 한 의존성을 사용합니다.</p>
</dd><dt id="uv-check--system-certs"><a href="#uv-check--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-check--tls-ca-store"><a href="#uv-check--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-check--ty-version"><a href="#uv-check--ty-version"><code>--ty-version</code></a> <i>ty-version</i></dt><dd><p>타입 검사에 사용할 ty의 버전입니다.</p>
<p>정확한 고정 버전으로 취급되는 버전(예: <code>0.0.1</code>), 버전 지정자(예: <code>&gt;=0.0.1</code>) 또는 사용 가능한 최신 버전을 사용하는 <code>latest</code>를 받습니다.</p>
<p>기본적으로 <code>ty</code>가 프로젝트 의존성이거나 프로젝트의 <code>dev</code> 그룹에 있는 의존성이면 uv는 <code>uv.lock</code>에서 해석된 정확한 버전을 사용합니다. 그렇지 않으면 <code>&gt;=0,&lt;2</code>를 충족하는 사용 가능한 최신 ty 버전을 사용합니다.</p>
</dd><dt id="uv-check--upgrade"><a href="#uv-check--upgrade"><code>--upgrade</code></a>, <code>-U</code></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 패키지 업그레이드를 허용합니다. <code>--refresh</code>를 함께 적용합니다.</p>
</dd><dt id="uv-check--upgrade-group"><a href="#uv-check--upgrade-group"><code>--upgrade-group</code></a> <i>upgrade-group</i></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 의존성 그룹에 있는 모든 패키지의 업그레이드를 허용합니다.</p>
</dd><dt id="uv-check--upgrade-package"><a href="#uv-check--upgrade-package"><code>--upgrade-package</code></a>, <code>-P</code> <i>upgrade-package</i></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 특정 패키지의 업그레이드를 허용합니다. <code>--refresh-package</code>를 함께 적용합니다.</p>
</dd><dt id="uv-check--verbose"><a href="#uv-check--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

## uv audit

프로젝트의 의존성을 감사합니다.

알려진 취약점과 함께 사용 중단이나 격리(quarantine) 같은 '부정적' 상태가 있는지 의존성을 감사합니다.

기본적으로 `tool.uv.default-groups`와 관계없이 프로젝트의 모든 extra와 의존성 그룹을 감사합니다. 모든 의존성 그룹을 생략하려면 `--no-default-groups`를 사용하세요. 개별 extra나 그룹을 제외하려면 `--no-extra` 또는 `--no-group`을 사용하세요.

감사에는 네트워크 접근이 필요하며 오프라인 모드에서는 수행할 수 없습니다.

<h3 class="cli-reference">사용법</h3>

```
uv audit [OPTIONS]
```

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-audit--allow-insecure-host"><a href="#uv-audit--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-audit--cache-dir"><a href="#uv-audit--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-audit--color"><a href="#uv-audit--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-audit--config-file"><a href="#uv-audit--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-audit--config-setting"><a href="#uv-audit--config-setting"><code>--config-setting</code></a>, <code>--config-settings</code>, <code>-C</code> <i>config-setting</i></dt><dd><p>PEP 517 빌드 백엔드에 전달할 설정으로, <code>KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-audit--config-settings-package"><a href="#uv-audit--config-settings-package"><code>--config-settings-package</code></a>, <code>--config-settings-package</code> <i>config-settings-package</i></dt><dd><p>특정 패키지의 PEP 517 빌드 백엔드에 전달할 설정으로, <code>PACKAGE:KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-audit--default-index"><a href="#uv-audit--default-index"><code>--default-index</code></a> <i>default-index</i></dt><dd><p>기본 패키지 인덱스입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--index</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p><code>UV_DEFAULT_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-audit--directory"><a href="#uv-audit--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-audit--exclude-newer"><a href="#uv-audit--exclude-newer"><code>--exclude-newer</code></a> <i>exclude-newer</i></dt><dd><p>후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p>날짜는 패키지 버전의 릴리스 날짜가 아니라 각 개별 배포 아티팩트의 업로드 시각(즉, 각 파일이 패키지 인덱스에 업로드된 시각)과 비교합니다.</p>
<p>RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)을 받습니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p><code>exclude-newer</code>를 비활성화하려면 <code>false</code>를 사용하세요.</p>
<p><code>UV_EXCLUDE_NEWER</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-audit--exclude-newer-package"><a href="#uv-audit--exclude-newer-package"><code>--exclude-newer-package</code></a> <i>exclude-newer-package</i></dt><dd><p>특정 패키지에 대해 후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p><code>PACKAGE=DATE</code> 형식의 패키지와 날짜 쌍을 받습니다. 여기서 <code>DATE</code>는 RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)입니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-audit--extra-index-url"><a href="#uv-audit--extra-index-url"><code>--extra-index-url</code></a> <i>extra-index-url</i></dt><dd><p>(사용 중단: 대신 <code>--index</code>를 사용하세요) <code>--index-url</code>에 더해 사용할 추가 패키지 인덱스 URL입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--index-url</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--extra-index-url</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>UV_EXTRA_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-audit--find-links"><a href="#uv-audit--find-links"><code>--find-links</code></a>, <code>-f</code> <i>find-links</i></dt><dd><p>레지스트리 인덱스에서 찾은 배포판 외에 후보 배포판을 검색할 위치입니다.</p>
<p>경로인 경우 대상은 최상위 수준에 wheel 파일(<code>.whl</code>) 또는 소스 배포판(예: <code>.tar.gz</code> 또는 <code>.zip</code>) 형태의 패키지를 포함하는 디렉터리여야 합니다.</p>
<p>URL인 경우 페이지는 위에서 설명한 형식을 따르는 패키지 파일 링크의 단순 목록을 포함해야 합니다.</p>
<p><code>UV_FIND_LINKS</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-audit--fork-strategy"><a href="#uv-audit--fork-strategy"><code>--fork-strategy</code></a> <i>fork-strategy</i></dt><dd><p>Python 버전과 플랫폼에 걸쳐 주어진 패키지의 여러 버전을 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 지원되는 각 Python 버전(<code>requires-python</code>)에 대해 각 패키지의 최신 버전을 선택하도록 최적화하면서, 플랫폼에 걸쳐 선택되는 버전의 수를 최소화합니다.</p>
<p><code>fewest</code>에서는 uv가 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환되는 이전 버전을 선호하여 각 패키지에 대해 선택되는 버전의 수를 최소화합니다.</p>
<p><code>UV_FORK_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>fewest</code>:  각 패키지에 대해 가장 적은 수의 버전을 선택하도록 최적화합니다. 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환된다면 이전 버전을 선호할 수 있습니다.</li>
<li><code>requires-python</code>:  지원되는 각 Python 버전에 대해 각 패키지의 지원되는 최신 버전을 선택하도록 최적화합니다.</li>
</ul></dd><dt id="uv-audit--frozen"><a href="#uv-audit--frozen"><code>--frozen</code></a></dt><dd><p>프로젝트를 잠그지 않고 요구 사항을 감사합니다 [env: UV_FROZEN=]</p>
<p>잠금 파일이 없으면 uv는 오류와 함께 종료됩니다.</p>
</dd><dt id="uv-audit--help"><a href="#uv-audit--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-audit--ignore"><a href="#uv-audit--ignore"><code>--ignore</code></a> <i>ignore</i></dt><dd><p>ID로 취약점을 무시합니다.</p>
<p>제공한 ID(별칭 포함) 중 하나라도 일치하는 취약점은 감사 결과에서 제외됩니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-audit--ignore-until-fixed"><a href="#uv-audit--ignore-until-fixed"><code>--ignore-until-fixed</code></a> <i>ignore-until-fixed</i></dt><dd><p>ID로 취약점을 무시하되, 사용할 수 있는 수정 버전이 없는 동안에만 무시합니다.</p>
<p>제공한 ID(별칭 포함) 중 하나라도 일치하는 취약점은 알려진 수정 버전이 없는 한 감사 결과에서 제외됩니다. 수정 버전이 나오면 그 취약점은 다시 보고됩니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-audit--index"><a href="#uv-audit--index"><code>--index</code></a> <i>index</i></dt><dd><p>기본 인덱스에 더해 의존성을 해석할 때 사용할 인덱스입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--default-index</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--index</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p>상대 경로를 인덱스 이름과 구분하려면 Unix에서는 <code>./</code> 또는 <code>../</code>를, Windows에서는 <code>.\\</code>, <code>..\\</code>, <code>./</code> 또는 <code>../</code>를 사용할 수 있습니다.</p>
<p><code>UV_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-audit--index-strategy"><a href="#uv-audit--index-strategy"><code>--index-strategy</code></a> <i>index-strategy</i></dt><dd><p>여러 인덱스 URL에 대해 해석할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 주어진 패키지를 사용할 수 있는 첫 번째 인덱스에서 멈추고, 해석을 그 첫 번째 인덱스에 있는 것으로 제한합니다(<code>first-index</code>). 이렇게 하면 공격자가 같은 이름의 악성 패키지를 다른 인덱스에 업로드하는 &quot;의존성 혼동(dependency confusion)&quot; 공격을 방지합니다.</p>
<p><code>UV_INDEX_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>first-index</code>:  주어진 패키지 이름에 일치하는 항목을 반환하는 첫 번째 인덱스의 결과만 사용합니다.</li>
<li><code>unsafe-first-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하되, 첫 번째 인덱스의 버전을 모두 소진한 뒤 다음 인덱스로 넘어갑니다.</li>
<li><code>unsafe-best-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하고 발견된 &quot;최선의&quot; 버전을 선호합니다. 패키지 버전이 여러 인덱스에 있으면 첫 번째 인덱스의 항목만 봅니다.</li>
</ul></dd><dt id="uv-audit--index-url"><a href="#uv-audit--index-url"><code>--index-url</code></a>, <code>-i</code> <i>index-url</i></dt><dd><p>(사용 중단: 대신 <code>--default-index</code>를 사용하세요) Python 패키지 인덱스의 URL입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--extra-index-url</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>UV_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-audit--keyring-provider"><a href="#uv-audit--keyring-provider"><code>--keyring-provider</code></a> <i>keyring-provider</i></dt><dd><p>인덱스 URL 인증에 <code>keyring</code> 사용을 시도합니다.</p>
<p>현재는 <code>--keyring-provider subprocess</code>만 지원하며, 이는 uv가 <code>keyring</code> CLI를 사용하여 인증을 처리하도록 구성합니다.</p>
<p>기본값은 <code>disabled</code>입니다.</p>
<p><code>UV_KEYRING_PROVIDER</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disabled</code>:  자격 증명 조회에 keyring을 사용하지 않습니다.</li>
<li><code>subprocess</code>:  자격 증명 조회에 <code>keyring</code> 명령을 사용합니다.</li>
</ul></dd><dt id="uv-audit--link-mode"><a href="#uv-audit--link-mode"><code>--link-mode</code></a> <i>link-mode</i></dt><dd><p>전역 캐시에서 패키지를 설치할 때 사용할 방법입니다.</p>
<p>이 옵션은 소스 배포판을 빌드할 때만 사용됩니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>clone</code>(Copy-on-Write라고도 함)이고, Windows에서는 <code>hardlink</code>입니다.</p>
<p>경고: 심볼릭 링크 링크 모드는 캐시와 대상 환경을 긴밀하게 결합하므로 사용을 권장하지 않습니다. 예를 들어 캐시를 비우면(<code>uv cache clean</code>) 기반이 되는 소스 파일이 제거되어 설치된 모든 패키지가 깨집니다. 심볼릭 링크는 주의해서 사용하세요.</p>
<p><code>UV_LINK_MODE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>clone</code>:  소스의 패키지를 대상으로 클론(즉, copy-on-write)합니다.</li>
<li><code>copy</code>:  소스의 패키지를 대상으로 복사합니다.</li>
<li><code>hardlink</code>:  소스의 패키지를 대상으로 하드 링크합니다.</li>
<li><code>symlink</code>:  소스의 패키지를 대상으로 심볼릭 링크합니다.</li>
</ul></dd><dt id="uv-audit--locked"><a href="#uv-audit--locked"><code>--locked</code></a></dt><dd><p><code>uv.lock</code>이 변경되지 않은 상태로 유지되는지 확인합니다 [env: UV_LOCKED=]</p>
<p>잠금 파일이 최신 상태여야 합니다. 잠금 파일이 없거나 업데이트해야 하면 uv는 오류와 함께 종료됩니다.</p>
</dd><dt id="uv-audit--managed-python"><a href="#uv-audit--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-audit--no-binary"><a href="#uv-audit--no-binary"><code>--no-binary</code></a></dt><dd><p>미리 빌드된 wheel을 설치하지 않습니다.</p>
<p>주어진 패키지는 소스에서 빌드되어 설치됩니다. 리졸버는 가능한 경우 패키지 메타데이터를 추출하기 위해 여전히 미리 빌드된 wheel을 사용합니다.</p>
<p><code>UV_NO_BINARY</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-audit--no-binary-package"><a href="#uv-audit--no-binary-package"><code>--no-binary-package</code></a> <i>no-binary-package</i></dt><dd><p>특정 패키지에 대해 미리 빌드된 wheel을 설치하지 않습니다 [env: <code>UV_NO_BINARY_PACKAGE</code>=]</p>
<p>패키지 이름은 환경과 구성의 목록에 추가됩니다. 그 목록과 명령줄에서 앞서 지정한 패키지 이름을 지우려면 <code>:none:</code>을 사용하세요.</p>
</dd><dt id="uv-audit--no-build"><a href="#uv-audit--no-build"><code>--no-build</code></a></dt><dd><p>소스 배포판을 빌드하지 않습니다.</p>
<p>활성화하면 uv는 이전에 빌드한 소스 배포판의 캐시된 wheel을 재사용하지만, 소스 배포판을 빌드해야 하는 작업은 오류와 함께 종료됩니다. 워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다. 또한 uv는 편집 가능한 요구 사항도 계속 빌드하며, 해당 빌드 백엔드는 임의의 Python 코드를 실행할 수 있습니다.</p>
<p><code>UV_NO_BUILD</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-audit--no-build-isolation"><a href="#uv-audit--no-build-isolation"><code>--no-build-isolation</code></a></dt><dd><p>소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
<p><code>UV_NO_BUILD_ISOLATION</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-audit--no-build-isolation-package"><a href="#uv-audit--no-build-isolation-package"><code>--no-build-isolation-package</code></a> <i>no-build-isolation-package</i></dt><dd><p>특정 패키지의 소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 해당 패키지의 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
</dd><dt id="uv-audit--no-build-package"><a href="#uv-audit--no-build-package"><code>--no-build-package</code></a> <i>no-build-package</i></dt><dd><p>특정 패키지의 소스 배포판을 빌드하지 않습니다 [env: <code>UV_NO_BUILD_PACKAGE</code>=]</p>
<p>워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다.</p>
<p>패키지 이름은 환경과 구성의 목록에 추가됩니다. 그 목록과 명령줄에서 앞서 지정한 패키지 이름을 지우려면 <code>:none:</code>을 사용하세요.</p>
</dd><dt id="uv-audit--no-cache"><a href="#uv-audit--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-audit--no-config"><a href="#uv-audit--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-audit--no-default-groups"><a href="#uv-audit--no-default-groups"><code>--no-default-groups</code></a></dt><dd><p>명시적으로 요청하지 않는 한 의존성 그룹을 감사하지 않습니다.</p>
<p>기본적으로 <code>uv audit</code>는 <code>tool.uv.default-groups</code>와 관계없이 모든 의존성 그룹을 포함합니다. 여전히 <code>--only-group</code> 또는 <code>--only-dev</code>로 그룹을 선택할 수 있습니다.</p>
<p><code>UV_NO_DEFAULT_GROUPS</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-audit--no-dev"><a href="#uv-audit--no-dev"><code>--no-dev</code></a></dt><dd><p>개발 의존성 그룹을 감사하지 않습니다 [env: UV_NO_DEV=]</p>
<p>이 옵션은 <code>--no-group dev</code>의 별칭입니다. 대신 모든 의존성 그룹을 제외하려면 <code>--no-default-groups</code>를 참고하세요.</p>
<p>이 옵션은 프로젝트에서 실행할 때만 사용할 수 있습니다.</p>
</dd><dt id="uv-audit--no-extra"><a href="#uv-audit--no-extra"><code>--no-extra</code></a> <i>no-extra</i></dt><dd><p>지정한 선택적 의존성을 감사하지 않습니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-audit--no-group"><a href="#uv-audit--no-group"><code>--no-group</code></a> <i>no-group</i></dt><dd><p>지정한 의존성 그룹을 감사하지 않습니다 [env: <code>UV_NO_GROUP</code>=]</p>
<p>여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-audit--no-index"><a href="#uv-audit--no-index"><code>--no-index</code></a></dt><dd><p>레지스트리 인덱스(예: PyPI)를 무시하고, 대신 직접 URL 의존성과 <code>--find-links</code>로 제공한 의존성에 의존합니다.</p>
</dd><dt id="uv-audit--no-managed-python"><a href="#uv-audit--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-audit--no-progress"><a href="#uv-audit--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-audit--no-python-downloads"><a href="#uv-audit--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-audit--no-require-build-hashes"><a href="#uv-audit--no-require-build-hashes"><code>--no-require-build-hashes</code></a></dt><dd><p>모든 빌드 의존성에 해시를 요구하지는 않습니다.</p>
</dd><dt id="uv-audit--no-sources"><a href="#uv-audit--no-sources"><code>--no-sources</code></a></dt><dd><p>의존성을 해석할 때 <code>tool.uv.sources</code> 테이블을 무시합니다. 워크스페이스, Git, URL 또는 로컬 경로 소스를 사용하는 대신 표준을 준수하는 게시 가능한 패키지 메타데이터를 기준으로 잠그는 데 사용합니다.</p>
<p><code>UV_NO_SOURCES</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-audit--no-sources-package"><a href="#uv-audit--no-sources-package"><code>--no-sources-package</code></a> <i>no-sources-package</i></dt><dd><p>지정한 패키지에 대해 <code>tool.uv.sources</code> 테이블의 소스를 사용하지 않습니다 [env: <code>UV_NO_SOURCES_PACKAGE</code>=]</p>
</dd><dt id="uv-audit--only-dev"><a href="#uv-audit--only-dev"><code>--only-dev</code></a></dt><dd><p>개발 의존성 그룹만 감사합니다.</p>
<p>프로젝트와 그 의존성은 생략됩니다.</p>
<p>이 옵션은 <code>--only-group dev</code>의 별칭입니다. <code>--no-default-groups</code>를 함께 적용합니다.</p>
</dd><dt id="uv-audit--only-group"><a href="#uv-audit--only-group"><code>--only-group</code></a> <i>only-group</i></dt><dd><p>지정한 의존성 그룹의 의존성만 감사합니다.</p>
<p>프로젝트와 그 의존성은 생략됩니다.</p>
<p>여러 번 지정할 수 있습니다. <code>--no-default-groups</code>를 함께 적용합니다.</p>
</dd><dt id="uv-audit--output-format"><a href="#uv-audit--output-format"><code>--output-format</code></a> <i>output-format</i></dt><dd><p>출력 형식을 선택합니다.</p>
<p>[기본값: text]</p><p>가능한 값:</p>
<ul>
<li><code>text</code>:  결과를 사람이 읽을 수 있는 형식으로 표시합니다.</li>
<li><code>json</code>:  결과를 JSON 형식으로 표시합니다.</li>
<li><code>sarif</code>:  결과를 SARIF 형식으로 표시합니다.</li>
</ul></dd><dt id="uv-audit--prerelease"><a href="#uv-audit--prerelease"><code>--prerelease</code></a> <i>prerelease</i></dt><dd><p>사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 안정 버전 후보를 선호하며, 활성 제약 조건을 충족하는 모든 안정 버전 후보가 거부된 뒤에만 사전 릴리스로 대체합니다(<code>if-necessary</code>).</p>
<p><code>UV_PRERELEASE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disallow</code>:  모든 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>allow</code>:  모든 사전 릴리스 버전을 허용합니다.</li>
<li><code>if-necessary</code>:  안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다.</li>
<li><code>explicit</code>:  명시적인 사전 릴리스 지정자가 있는 직접 관리하는(first-party) 패키지에 대해 안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다. 다른 모든 패키지에는 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>if-necessary-or-explicit</code>:  <code>if-necessary</code>의 사용 중단된 별칭입니다.</li>
</ul></dd><dt id="uv-audit--prerelease-package"><a href="#uv-audit--prerelease-package"><code>--prerelease-package</code></a> <i>prerelease-package</i></dt><dd><p>특정 패키지의 사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p><code>PACKAGE=MODE</code> 형식의 패키지와 모드 쌍을 받습니다. 여기서 <code>MODE</code>는 <code>--prerelease</code>가 받는 모든 값입니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-audit--project"><a href="#uv-audit--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-audit--python-platform"><a href="#uv-audit--python-platform"><code>--python-platform</code></a> <i>python-platform</i></dt><dd><p>감사할 때 사용할 플랫폼입니다.</p>
<p>예를 들어 Windows에 설치할 때 포함될 의존성을 감사하려면 <code>--platform windows</code>를 전달하세요.</p>
<p><code>x86_64-unknown-linux-gnu</code> 또는 <code>aarch64-apple-darwin</code>처럼 대상 플랫폼을 CPU, 공급업체, 운영 체제 이름으로 설명하는 문자열인 &quot;타깃 트리플(target triple)&quot;로 나타냅니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>windows</code>:  Windows의 기본 타깃인 <code>x86_64-pc-windows-msvc</code>의 별칭입니다.</li>
<li><code>linux</code>:  Linux의 기본 타깃인 <code>x86_64-unknown-linux-gnu</code>의 별칭입니다.</li>
<li><code>macos</code>:  macOS의 기본 타깃인 <code>aarch64-apple-darwin</code>의 별칭입니다.</li>
<li><code>x86_64-pc-windows-msvc</code>:  64비트 x86 Windows 타깃입니다.</li>
<li><code>aarch64-pc-windows-msvc</code>:  ARM64 Windows 타깃입니다.</li>
<li><code>i686-pc-windows-msvc</code>:  32비트 x86 Windows 타깃입니다.</li>
<li><code>x86_64-unknown-linux-gnu</code>:  x86 Linux 타깃입니다. <code>x86_64-manylinux_2_28</code>과 동일합니다.</li>
<li><code>aarch64-apple-darwin</code>:  Apple Silicon 기기에서 볼 수 있는 ARM 기반 macOS 타깃입니다.</li>
<li><code>x86_64-apple-darwin</code>:  x86 macOS 타깃입니다.</li>
<li><code>aarch64-unknown-linux-gnu</code>:  ARM64 Linux 타깃입니다. <code>aarch64-manylinux_2_28</code>과 동일합니다.</li>
<li><code>aarch64-unknown-linux-musl</code>:  ARM64 Linux 타깃입니다.</li>
<li><code>x86_64-unknown-linux-musl</code>:  <code>x86_64</code> Linux 타깃입니다.</li>
<li><code>riscv64-unknown-linux</code>:  RISCV64 Linux 타깃입니다.</li>
<li><code>x86_64-manylinux2014</code>:  <code>manylinux2014</code> 플랫폼용 <code>x86_64</code> 타깃입니다. <code>x86_64-manylinux_2_17</code>과 동일합니다.</li>
<li><code>x86_64-manylinux_2_17</code>:  <code>manylinux_2_17</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_28</code>:  <code>manylinux_2_28</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_31</code>:  <code>manylinux_2_31</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_32</code>:  <code>manylinux_2_32</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_33</code>:  <code>manylinux_2_33</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_34</code>:  <code>manylinux_2_34</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_35</code>:  <code>manylinux_2_35</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_36</code>:  <code>manylinux_2_36</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_37</code>:  <code>manylinux_2_37</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_38</code>:  <code>manylinux_2_38</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_39</code>:  <code>manylinux_2_39</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_40</code>:  <code>manylinux_2_40</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>aarch64-manylinux2014</code>:  <code>manylinux2014</code> 플랫폼용 ARM64 타깃입니다. <code>aarch64-manylinux_2_17</code>과 동일합니다.</li>
<li><code>aarch64-manylinux_2_17</code>:  <code>manylinux_2_17</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_28</code>:  <code>manylinux_2_28</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_31</code>:  <code>manylinux_2_31</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_32</code>:  <code>manylinux_2_32</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_33</code>:  <code>manylinux_2_33</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_34</code>:  <code>manylinux_2_34</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_35</code>:  <code>manylinux_2_35</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_36</code>:  <code>manylinux_2_36</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_37</code>:  <code>manylinux_2_37</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_38</code>:  <code>manylinux_2_38</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_39</code>:  <code>manylinux_2_39</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_40</code>:  <code>manylinux_2_40</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-linux-android</code>:  ARM64 Android 타깃입니다.</li>
<li><code>x86_64-linux-android</code>:  <code>x86_64</code> Android 타깃입니다.</li>
<li><code>wasm32-pyodide2024</code>:  Pyodide 2024 플랫폼을 사용하는 wasm32 타깃입니다. Python 3.12와 함께 사용하기 위한 것입니다. <a href="https://pyodide.org/en/stable/development/abi/312.html">https://pyodide.org/en/stable/development/abi/312.html</a>을 참고하세요.</li>
<li><code>wasm32-pyodide2025</code>:  Pyodide 2025 플랫폼을 사용하는 wasm32 타깃입니다. Python 3.13과 함께 사용하기 위한 것입니다. <a href="https://pyodide.org/en/stable/development/abi/313.html">https://pyodide.org/en/stable/development/abi/313.html</a>을 참고하세요.</li>
<li><code>wasm32-pyemscripten_2026_0</code>:  <code>pyemscripten_2026_0</code> 플랫폼을 사용하는 wasm32 타깃입니다. Python 3.14와 함께 사용하기 위한 것입니다. <a href="https://pyodide.org/en/stable/development/abi/314.html">https://pyodide.org/en/stable/development/abi/314.html</a>을 참고하세요.</li>
<li><code>arm64-apple-ios</code>:  iOS 기기용 ARM64 타깃입니다.</li>
<li><code>arm64-apple-ios-simulator</code>:  iOS 시뮬레이터용 ARM64 타깃입니다.</li>
<li><code>x86_64-apple-ios-simulator</code>:  iOS 시뮬레이터용 <code>x86_64</code> 타깃입니다.</li>
</ul></dd><dt id="uv-audit--python-version"><a href="#uv-audit--python-version"><code>--python-version</code></a> <i>python-version</i></dt><dd><p>감사할 때 사용할 Python 버전입니다.</p>
<p>예를 들어 Python 3.10에 설치할 때 포함될 의존성을 감사하려면 <code>--python-version 3.10</code>을 전달하세요.</p>
<p>기본값은 검색된 Python 인터프리터의 버전입니다.</p>
</dd><dt id="uv-audit--quiet"><a href="#uv-audit--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-audit--require-build-hashes"><a href="#uv-audit--require-build-hashes"><code>--require-build-hashes</code></a></dt><dd><p>모든 빌드 의존성에 해시를 요구합니다.</p>
<p>해시는 <code>tool.uv.build-constraint-dependencies</code> 또는 <code>build-system.requires</code>의 URL 프래그먼트(예: <code>#sha256=...</code>)로 제공할 수 있습니다. 런타임 의존성에는 해시를 요구하지 않습니다.</p>
<p>이 옵션은 <code>--require-hashes</code>와 별개입니다. 그 옵션은 <code>uv pip</code> 설치에서는 런타임 요구 사항에 적용되고, <code>uv build</code>에서는 명령줄 빌드 제약 조건에 적용됩니다.</p>
<p>번들로 포함된 <code>uv_build</code> 백엔드는 uv 실행 파일의 일부이므로 uv가 이를 사용할 때는 해시가 필요하지 않습니다. 빌드 격리를 비활성화하면 빌드 의존성이 이미 설치되어 있어야 하며 그 해시는 확인하지 않습니다.</p>
</dd><dt id="uv-audit--resolution"><a href="#uv-audit--resolution"><code>--resolution</code></a> <i>resolution</i></dt><dd><p>주어진 패키지 요구 사항에 대해 호환되는 여러 버전 중에서 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 각 패키지의 호환되는 최신 버전을 사용합니다(<code>highest</code>).</p>
<p><code>UV_RESOLUTION</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>highest</code>:  각 패키지의 호환되는 가장 높은 버전으로 해석합니다.</li>
<li><code>lowest</code>:  각 패키지의 호환되는 가장 낮은 버전으로 해석합니다.</li>
<li><code>lowest-direct</code>:  직접 의존성은 호환되는 가장 낮은 버전으로, 전이 의존성은 호환되는 가장 높은 버전으로 해석합니다.</li>
</ul></dd><dt id="uv-audit--script"><a href="#uv-audit--script"><code>--script</code></a> <i>script</i></dt><dd><p>현재 프로젝트가 아니라 지정한 PEP 723 Python 스크립트를 감사합니다.</p>
<p>지정한 스크립트는 감사하기 전에 <code>uv lock --script &lt;script&gt;</code> 등으로 잠겨 있어야 합니다.</p>
</dd><dt id="uv-audit--service-format"><a href="#uv-audit--service-format"><code>--service-format</code></a> <i>service-format</i></dt><dd><p>취약점 조회에 사용할 서비스 형식입니다.</p>
<p>각 서비스 형식에는 기본 URL이 있으며, <code>--service-url</code>로 변경할 수 있습니다. 기본값은 다음과 같습니다.</p>
<ul>
<li>OSV: <a href="https://api.osv.dev/">https://api.osv.dev/</a></li>
</ul>
<p>[기본값: osv]</p><p>가능한 값:</p>
<ul>
<li><code>osv</code></li>
</ul></dd><dt id="uv-audit--service-url"><a href="#uv-audit--service-url"><code>--service-url</code></a> <i>service-url</i></dt><dd><p>취약점 서비스 API 엔드포인트의 URL입니다.</p>
<p>지정하지 않으면 선택한 서비스의 기본 URL을 사용합니다.</p>
<p><code>--service-format</code>으로 다른 형식을 요청하지 않는 한 서비스는 OSV 프로토콜을 사용해야 합니다.</p>
</dd><dt id="uv-audit--system-certs"><a href="#uv-audit--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-audit--tls-ca-store"><a href="#uv-audit--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-audit--upgrade"><a href="#uv-audit--upgrade"><code>--upgrade</code></a>, <code>-U</code></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 패키지 업그레이드를 허용합니다. <code>--refresh</code>를 함께 적용합니다.</p>
</dd><dt id="uv-audit--upgrade-group"><a href="#uv-audit--upgrade-group"><code>--upgrade-group</code></a> <i>upgrade-group</i></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 의존성 그룹에 있는 모든 패키지의 업그레이드를 허용합니다.</p>
</dd><dt id="uv-audit--upgrade-package"><a href="#uv-audit--upgrade-package"><code>--upgrade-package</code></a>, <code>-P</code> <i>upgrade-package</i></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 특정 패키지의 업그레이드를 허용합니다. <code>--refresh-package</code>를 함께 적용합니다.</p>
</dd><dt id="uv-audit--verbose"><a href="#uv-audit--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

## uv tool

Python 패키지가 제공하는 명령을 실행하고 설치합니다.

<h3 class="cli-reference">사용법</h3>

```
uv tool [OPTIONS] <COMMAND>
```

<h3 class="cli-reference">명령</h3>

<dl class="cli-reference"><dt><a href="#uv-tool-run"><code>uv tool run</code></a></dt><dd><p>Python 패키지가 제공하는 명령을 실행합니다.</p></dd>
<dt><a href="#uv-tool-install"><code>uv tool install</code></a></dt><dd><p>Python 패키지가 제공하는 명령을 설치합니다.</p></dd>
<dt><a href="#uv-tool-upgrade"><code>uv tool upgrade</code></a></dt><dd><p>설치된 도구를 업그레이드합니다.</p></dd>
<dt><a href="#uv-tool-list"><code>uv tool list</code></a></dt><dd><p>설치된 도구를 나열합니다.</p></dd>
<dt><a href="#uv-tool-audit"><code>uv tool audit</code></a></dt><dd><p>설치된 도구와 그 의존성을 감사합니다.</p></dd>
<dt><a href="#uv-tool-uninstall"><code>uv tool uninstall</code></a></dt><dd><p>도구를 제거합니다.</p></dd>
<dt><a href="#uv-tool-update-shell"><code>uv tool update-shell</code></a></dt><dd><p>도구 실행 파일 디렉터리가 <code>PATH</code>에 있도록 합니다.</p></dd>
<dt><a href="#uv-tool-dir"><code>uv tool dir</code></a></dt><dd><p>uv 도구 디렉터리의 경로를 표시합니다.</p></dd>
</dl>

### uv tool run

Python 패키지가 제공하는 명령을 실행합니다.

기본적으로 설치할 패키지는 명령 이름과 일치하는 것으로 가정합니다.

명령 이름에는 `<package>@<version>` 형식으로 정확한 버전을 포함할 수 있습니다(예: `uv tool run ruff@0.3.0`). 더 복잡한 버전 지정이 필요하거나 명령을 다른 패키지가 제공하는 경우에는 `--from`을 사용하세요.

`uvx`로 Python을 호출할 수 있습니다(예: `uvx python` 또는 `uvx python@<version>`). 격리된 가상 환경에서 Python 인터프리터가 시작됩니다.

이전에 `uv tool install`로 도구를 설치했다면, 버전을 요청하거나 `--isolated` 플래그를 사용하지 않는 한 설치된 버전을 사용합니다.

`uvx`는 `uv tool run`의 편리한 별칭으로 제공되며, 둘의 동작은 동일합니다.

명령을 지정하지 않으면 설치된 도구를 표시합니다.

패키지는 uv 캐시 디렉터리의 임시 가상 환경에 설치됩니다.

<h3 class="cli-reference">사용법</h3>

```
uv tool run [OPTIONS] [COMMAND]
```

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-tool-run--allow-insecure-host"><a href="#uv-tool-run--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-run--build-constraints"><a href="#uv-tool-run--build-constraints"><code>--build-constraints</code></a>, <code>--build-constraint</code>, <code>-b</code> <i>build-constraints</i></dt><dd><p>소스 배포판을 빌드할 때 주어진 요구 사항 파일을 사용하여 빌드 의존성을 제한합니다 [env: <code>UV_BUILD_CONSTRAINT</code>=]</p>
<p>제약 조건 파일은 설치되는 요구 사항의 <em>버전</em>만 제어하는 <code>requirements.txt</code> 형태의 파일입니다. 그러나 제약 조건 파일에 패키지를 포함해도 그 패키지의 설치가 유발되지는 <em>않습니다</em>.</p>
</dd><dt id="uv-tool-run--cache-dir"><a href="#uv-tool-run--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-run--color"><a href="#uv-tool-run--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-tool-run--compile-bytecode"><a href="#uv-tool-run--compile-bytecode"><code>--compile-bytecode</code></a>, <code>--compile</code></dt><dd><p>설치 후 Python 파일을 바이트코드로 컴파일합니다.</p>
<p>기본적으로 uv는 Python(<code>.py</code>) 파일을 바이트코드(<code>__pycache__/*.pyc</code>)로 컴파일하지 않으며, 대신 모듈을 처음 임포트할 때 지연 방식으로 컴파일이 수행됩니다. CLI 애플리케이션이나 Docker 컨테이너처럼 시작 시간이 중요한 사용 사례에서는 이 옵션을 활성화하여 설치 시간이 길어지는 대신 시작 시간을 줄일 수 있습니다.</p>
<p>활성화하면 설치 작업(예: <code>uv pip install</code>)은 설치되거나 다시 설치된 Python 파일을 컴파일합니다. 동기화 작업을 수행하는 명령(예: <code>uv sync</code> 또는 <code>uv run</code>)은 수정되지 않는 패키지를 포함하여 site-packages 디렉터리 전체를 처리합니다.</p>
<p><code>UV_COMPILE_BYTECODE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-run--config-file"><a href="#uv-tool-run--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-run--config-setting"><a href="#uv-tool-run--config-setting"><code>--config-setting</code></a>, <code>--config-settings</code>, <code>-C</code> <i>config-setting</i></dt><dd><p>PEP 517 빌드 백엔드에 전달할 설정으로, <code>KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-tool-run--config-settings-package"><a href="#uv-tool-run--config-settings-package"><code>--config-settings-package</code></a>, <code>--config-settings-package</code> <i>config-settings-package</i></dt><dd><p>특정 패키지의 PEP 517 빌드 백엔드에 전달할 설정으로, <code>PACKAGE:KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-tool-run--constraints"><a href="#uv-tool-run--constraints"><code>--constraints</code></a>, <code>--constraint</code>, <code>-c</code> <i>constraints</i></dt><dd><p>주어진 요구 사항 파일을 사용하여 버전을 제한합니다 [env: <code>UV_CONSTRAINT</code>=]</p>
<p>제약 조건 파일은 설치되는 요구 사항의 <em>버전</em>만 제어하는 <code>requirements.txt</code> 형태의 파일입니다. 그러나 제약 조건 파일에 패키지를 포함해도 그 패키지의 설치가 유발되지는 <em>않습니다</em>.</p>
<p>pip의 <code>--constraint</code> 옵션과 동일합니다.</p>
</dd><dt id="uv-tool-run--default-index"><a href="#uv-tool-run--default-index"><code>--default-index</code></a> <i>default-index</i></dt><dd><p>기본 패키지 인덱스입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--index</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p><code>UV_DEFAULT_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-run--directory"><a href="#uv-tool-run--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-run--env-file"><a href="#uv-tool-run--env-file"><code>--env-file</code></a> <i>env-file</i></dt><dd><p><code>.env</code> 파일에서 환경 변수를 로드합니다.</p>
<p>여러 번 지정할 수 있으며, 뒤의 파일이 앞의 파일에 정의된 값을 재정의합니다.</p>
<p><code>UV_ENV_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-run--exclude-newer"><a href="#uv-tool-run--exclude-newer"><code>--exclude-newer</code></a> <i>exclude-newer</i></dt><dd><p>후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p>날짜는 패키지 버전의 릴리스 날짜가 아니라 각 개별 배포 아티팩트의 업로드 시각(즉, 각 파일이 패키지 인덱스에 업로드된 시각)과 비교합니다.</p>
<p>RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)을 받습니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p><code>exclude-newer</code>를 비활성화하려면 <code>false</code>를 사용하세요.</p>
<p><code>UV_EXCLUDE_NEWER</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-run--exclude-newer-package"><a href="#uv-tool-run--exclude-newer-package"><code>--exclude-newer-package</code></a> <i>exclude-newer-package</i></dt><dd><p>특정 패키지에 대해 후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p><code>PACKAGE=DATE</code> 형식의 패키지와 날짜 쌍을 받습니다. 여기서 <code>DATE</code>는 RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)입니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-tool-run--extra-index-url"><a href="#uv-tool-run--extra-index-url"><code>--extra-index-url</code></a> <i>extra-index-url</i></dt><dd><p>(사용 중단: 대신 <code>--index</code>를 사용하세요) <code>--index-url</code>에 더해 사용할 추가 패키지 인덱스 URL입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--index-url</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--extra-index-url</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>UV_EXTRA_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-run--find-links"><a href="#uv-tool-run--find-links"><code>--find-links</code></a>, <code>-f</code> <i>find-links</i></dt><dd><p>레지스트리 인덱스에서 찾은 배포판 외에 후보 배포판을 검색할 위치입니다.</p>
<p>경로인 경우 대상은 최상위 수준에 wheel 파일(<code>.whl</code>) 또는 소스 배포판(예: <code>.tar.gz</code> 또는 <code>.zip</code>) 형태의 패키지를 포함하는 디렉터리여야 합니다.</p>
<p>URL인 경우 페이지는 위에서 설명한 형식을 따르는 패키지 파일 링크의 단순 목록을 포함해야 합니다.</p>
<p><code>UV_FIND_LINKS</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-run--fork-strategy"><a href="#uv-tool-run--fork-strategy"><code>--fork-strategy</code></a> <i>fork-strategy</i></dt><dd><p>Python 버전과 플랫폼에 걸쳐 주어진 패키지의 여러 버전을 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 지원되는 각 Python 버전(<code>requires-python</code>)에 대해 각 패키지의 최신 버전을 선택하도록 최적화하면서, 플랫폼에 걸쳐 선택되는 버전의 수를 최소화합니다.</p>
<p><code>fewest</code>에서는 uv가 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환되는 이전 버전을 선호하여 각 패키지에 대해 선택되는 버전의 수를 최소화합니다.</p>
<p><code>UV_FORK_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>fewest</code>:  각 패키지에 대해 가장 적은 수의 버전을 선택하도록 최적화합니다. 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환된다면 이전 버전을 선호할 수 있습니다.</li>
<li><code>requires-python</code>:  지원되는 각 Python 버전에 대해 각 패키지의 지원되는 최신 버전을 선택하도록 최적화합니다.</li>
</ul></dd><dt id="uv-tool-run--from"><a href="#uv-tool-run--from"><code>--from</code></a> <i>from</i></dt><dd><p>명령을 제공하는 데 주어진 패키지를 사용합니다.</p>
<p>기본적으로 패키지 이름은 명령 이름과 일치하는 것으로 가정합니다.</p>
</dd><dt id="uv-tool-run--help"><a href="#uv-tool-run--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-tool-run--index"><a href="#uv-tool-run--index"><code>--index</code></a> <i>index</i></dt><dd><p>기본 인덱스에 더해 의존성을 해석할 때 사용할 인덱스입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--default-index</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--index</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p>상대 경로를 인덱스 이름과 구분하려면 Unix에서는 <code>./</code> 또는 <code>../</code>를, Windows에서는 <code>.\\</code>, <code>..\\</code>, <code>./</code> 또는 <code>../</code>를 사용할 수 있습니다.</p>
<p><code>UV_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-run--index-strategy"><a href="#uv-tool-run--index-strategy"><code>--index-strategy</code></a> <i>index-strategy</i></dt><dd><p>여러 인덱스 URL에 대해 해석할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 주어진 패키지를 사용할 수 있는 첫 번째 인덱스에서 멈추고, 해석을 그 첫 번째 인덱스에 있는 것으로 제한합니다(<code>first-index</code>). 이렇게 하면 공격자가 같은 이름의 악성 패키지를 다른 인덱스에 업로드하는 &quot;의존성 혼동(dependency confusion)&quot; 공격을 방지합니다.</p>
<p><code>UV_INDEX_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>first-index</code>:  주어진 패키지 이름에 일치하는 항목을 반환하는 첫 번째 인덱스의 결과만 사용합니다.</li>
<li><code>unsafe-first-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하되, 첫 번째 인덱스의 버전을 모두 소진한 뒤 다음 인덱스로 넘어갑니다.</li>
<li><code>unsafe-best-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하고 발견된 &quot;최선의&quot; 버전을 선호합니다. 패키지 버전이 여러 인덱스에 있으면 첫 번째 인덱스의 항목만 봅니다.</li>
</ul></dd><dt id="uv-tool-run--index-url"><a href="#uv-tool-run--index-url"><code>--index-url</code></a>, <code>-i</code> <i>index-url</i></dt><dd><p>(사용 중단: 대신 <code>--default-index</code>를 사용하세요) Python 패키지 인덱스의 URL입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--extra-index-url</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>UV_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-run--isolated"><a href="#uv-tool-run--isolated"><code>--isolated</code></a></dt><dd><p>이미 설치된 도구를 무시하고 격리된 가상 환경에서 도구를 실행합니다 [env: UV_ISOLATED=]</p>
</dd><dt id="uv-tool-run--keyring-provider"><a href="#uv-tool-run--keyring-provider"><code>--keyring-provider</code></a> <i>keyring-provider</i></dt><dd><p>인덱스 URL 인증에 <code>keyring</code> 사용을 시도합니다.</p>
<p>현재는 <code>--keyring-provider subprocess</code>만 지원하며, 이는 uv가 <code>keyring</code> CLI를 사용하여 인증을 처리하도록 구성합니다.</p>
<p>기본값은 <code>disabled</code>입니다.</p>
<p><code>UV_KEYRING_PROVIDER</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disabled</code>:  자격 증명 조회에 keyring을 사용하지 않습니다.</li>
<li><code>subprocess</code>:  자격 증명 조회에 <code>keyring</code> 명령을 사용합니다.</li>
</ul></dd><dt id="uv-tool-run--lfs"><a href="#uv-tool-run--lfs"><code>--lfs</code></a></dt><dd><p>Git에서 의존성을 추가할 때 Git LFS를 사용할지 여부입니다.</p>
</dd><dt id="uv-tool-run--link-mode"><a href="#uv-tool-run--link-mode"><code>--link-mode</code></a> <i>link-mode</i></dt><dd><p>전역 캐시에서 패키지를 설치할 때 사용할 방법입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>clone</code>(Copy-on-Write라고도 함)이고, Windows에서는 <code>hardlink</code>입니다.</p>
<p>경고: 심볼릭 링크 링크 모드는 캐시와 대상 환경을 긴밀하게 결합하므로 사용을 권장하지 않습니다. 예를 들어 캐시를 비우면(<code>uv cache clean</code>) 기반이 되는 소스 파일이 제거되어 설치된 모든 패키지가 깨집니다. 심볼릭 링크는 주의해서 사용하세요.</p>
<p><code>UV_LINK_MODE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>clone</code>:  소스의 패키지를 대상으로 클론(즉, copy-on-write)합니다.</li>
<li><code>copy</code>:  소스의 패키지를 대상으로 복사합니다.</li>
<li><code>hardlink</code>:  소스의 패키지를 대상으로 하드 링크합니다.</li>
<li><code>symlink</code>:  소스의 패키지를 대상으로 심볼릭 링크합니다.</li>
</ul></dd><dt id="uv-tool-run--managed-python"><a href="#uv-tool-run--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-tool-run--no-binary"><a href="#uv-tool-run--no-binary"><code>--no-binary</code></a></dt><dd><p>미리 빌드된 wheel을 설치하지 않습니다.</p>
<p>주어진 패키지는 소스에서 빌드되어 설치됩니다. 리졸버는 가능한 경우 패키지 메타데이터를 추출하기 위해 여전히 미리 빌드된 wheel을 사용합니다.</p>
<p><code>UV_NO_BINARY</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-run--no-binary-package"><a href="#uv-tool-run--no-binary-package"><code>--no-binary-package</code></a> <i>no-binary-package</i></dt><dd><p>특정 패키지에 대해 미리 빌드된 wheel을 설치하지 않습니다 [env: <code>UV_NO_BINARY_PACKAGE</code>=]</p>
<p>패키지 이름은 환경과 구성의 목록에 추가됩니다. 그 목록과 명령줄에서 앞서 지정한 패키지 이름을 지우려면 <code>:none:</code>을 사용하세요.</p>
</dd><dt id="uv-tool-run--no-build"><a href="#uv-tool-run--no-build"><code>--no-build</code></a></dt><dd><p>소스 배포판을 빌드하지 않습니다.</p>
<p>활성화하면 uv는 이전에 빌드한 소스 배포판의 캐시된 wheel을 재사용하지만, 소스 배포판을 빌드해야 하는 작업은 오류와 함께 종료됩니다. 워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다. 또한 uv는 편집 가능한 요구 사항도 계속 빌드하며, 해당 빌드 백엔드는 임의의 Python 코드를 실행할 수 있습니다.</p>
<p><code>UV_NO_BUILD</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-run--no-build-isolation"><a href="#uv-tool-run--no-build-isolation"><code>--no-build-isolation</code></a></dt><dd><p>소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
<p><code>UV_NO_BUILD_ISOLATION</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-run--no-build-isolation-package"><a href="#uv-tool-run--no-build-isolation-package"><code>--no-build-isolation-package</code></a> <i>no-build-isolation-package</i></dt><dd><p>특정 패키지의 소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 해당 패키지의 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
</dd><dt id="uv-tool-run--no-build-package"><a href="#uv-tool-run--no-build-package"><code>--no-build-package</code></a> <i>no-build-package</i></dt><dd><p>특정 패키지의 소스 배포판을 빌드하지 않습니다 [env: <code>UV_NO_BUILD_PACKAGE</code>=]</p>
<p>워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다.</p>
<p>패키지 이름은 환경과 구성의 목록에 추가됩니다. 그 목록과 명령줄에서 앞서 지정한 패키지 이름을 지우려면 <code>:none:</code>을 사용하세요.</p>
</dd><dt id="uv-tool-run--no-cache"><a href="#uv-tool-run--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-run--no-config"><a href="#uv-tool-run--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-run--no-env-file"><a href="#uv-tool-run--no-env-file"><code>--no-env-file</code></a></dt><dd><p><code>.env</code> 파일에서 환경 변수를 읽지 않습니다 [env: UV_NO_ENV_FILE=]</p>
</dd><dt id="uv-tool-run--no-index"><a href="#uv-tool-run--no-index"><code>--no-index</code></a></dt><dd><p>레지스트리 인덱스(예: PyPI)를 무시하고, 대신 직접 URL 의존성과 <code>--find-links</code>로 제공한 의존성에 의존합니다.</p>
</dd><dt id="uv-tool-run--no-managed-python"><a href="#uv-tool-run--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-tool-run--no-progress"><a href="#uv-tool-run--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-tool-run--no-python-downloads"><a href="#uv-tool-run--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-tool-run--no-require-build-hashes"><a href="#uv-tool-run--no-require-build-hashes"><code>--no-require-build-hashes</code></a></dt><dd><p>모든 빌드 의존성에 해시를 요구하지는 않습니다.</p>
</dd><dt id="uv-tool-run--no-sources"><a href="#uv-tool-run--no-sources"><code>--no-sources</code></a></dt><dd><p>의존성을 해석할 때 <code>tool.uv.sources</code> 테이블을 무시합니다. 워크스페이스, Git, URL 또는 로컬 경로 소스를 사용하는 대신 표준을 준수하는 게시 가능한 패키지 메타데이터를 기준으로 잠그는 데 사용합니다.</p>
<p><code>UV_NO_SOURCES</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-run--no-sources-package"><a href="#uv-tool-run--no-sources-package"><code>--no-sources-package</code></a> <i>no-sources-package</i></dt><dd><p>지정한 패키지에 대해 <code>tool.uv.sources</code> 테이블의 소스를 사용하지 않습니다 [env: <code>UV_NO_SOURCES_PACKAGE</code>=]</p>
</dd><dt id="uv-tool-run--offline"><a href="#uv-tool-run--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-tool-run--overrides"><a href="#uv-tool-run--overrides"><code>--overrides</code></a>, <code>--override</code> <i>overrides</i></dt><dd><p>주어진 요구 사항 파일을 사용하여 버전을 재정의합니다 [env: <code>UV_OVERRIDE</code>=]</p>
<p>재정의 파일은 구성 패키지가 선언한 요구 사항과 관계없이, 그리고 잘못된 해석으로 간주될지와 관계없이 요구 사항의 특정 버전을 강제로 설치하는 <code>requirements.txt</code> 형태의 파일입니다.</p>
<p>제약 조건은 구성 패키지의 요구 사항과 결합된다는 점에서 <em>추가적</em>인 반면, 재정의는 구성 패키지의 요구 사항을 완전히 대체한다는 점에서 <em>절대적</em>입니다.</p>
</dd><dt id="uv-tool-run--prerelease"><a href="#uv-tool-run--prerelease"><code>--prerelease</code></a> <i>prerelease</i></dt><dd><p>사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 안정 버전 후보를 선호하며, 활성 제약 조건을 충족하는 모든 안정 버전 후보가 거부된 뒤에만 사전 릴리스로 대체합니다(<code>if-necessary</code>).</p>
<p><code>UV_PRERELEASE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disallow</code>:  모든 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>allow</code>:  모든 사전 릴리스 버전을 허용합니다.</li>
<li><code>if-necessary</code>:  안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다.</li>
<li><code>explicit</code>:  명시적인 사전 릴리스 지정자가 있는 직접 관리하는(first-party) 패키지에 대해 안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다. 다른 모든 패키지에는 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>if-necessary-or-explicit</code>:  <code>if-necessary</code>의 사용 중단된 별칭입니다.</li>
</ul></dd><dt id="uv-tool-run--prerelease-package"><a href="#uv-tool-run--prerelease-package"><code>--prerelease-package</code></a> <i>prerelease-package</i></dt><dd><p>특정 패키지의 사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p><code>PACKAGE=MODE</code> 형식의 패키지와 모드 쌍을 받습니다. 여기서 <code>MODE</code>는 <code>--prerelease</code>가 받는 모든 값입니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-tool-run--project"><a href="#uv-tool-run--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-run--python"><a href="#uv-tool-run--python"><code>--python</code></a>, <code>-p</code> <i>python</i></dt><dd><p>실행 환경을 구축하는 데 사용할 Python 인터프리터입니다.</p>
<p>Python 검색과 지원되는 요청 형식에 대한 자세한 내용은 <a href="#uv-python">uv python</a>을 참고하세요.</p>
<p><code>UV_PYTHON</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-run--python-platform"><a href="#uv-tool-run--python-platform"><code>--python-platform</code></a> <i>python-platform</i></dt><dd><p>요구 사항을 설치할 대상 플랫폼입니다.</p>
<p><code>x86_64-unknown-linux-gnu</code> 또는 <code>aarch64-apple-darwin</code>처럼 대상 플랫폼을 CPU, 공급업체, 운영 체제 이름으로 설명하는 문자열인 &quot;타깃 트리플(target triple)&quot;로 나타냅니다.</p>
<p>macOS(Darwin)를 대상으로 할 때 기본 최소 버전은 <code>13.0</code>입니다. 다른 최소 버전(예: <code>14.0</code>)을 지정하려면 <code>MACOSX_DEPLOYMENT_TARGET</code>을 사용하세요.</p>
<p>iOS를 대상으로 할 때 기본 최소 버전은 <code>13.0</code>입니다. 다른 최소 버전(예: <code>14.0</code>)을 지정하려면 <code>IPHONEOS_DEPLOYMENT_TARGET</code>을 사용하세요.</p>
<p>Android를 대상으로 할 때 기본 최소 Android API 수준은 <code>24</code>입니다. 다른 최소 버전(예: <code>26</code>)을 지정하려면 <code>ANDROID_API_LEVEL</code>을 사용하세요.</p>
<p>경고: 지정하면 uv는 <em>대상</em> 플랫폼과 호환되는 wheel을 선택하므로, 설치된 배포판이 <em>현재</em> 플랫폼과 호환되지 않을 수 있습니다. 반대로 소스에서 빌드한 배포판은 <em>현재</em> 플랫폼용으로 빌드되므로 <em>대상</em> 플랫폼과 호환되지 않을 수 있습니다. <code>--python-platform</code> 옵션은 고급 사용 사례를 위한 것입니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>windows</code>:  Windows의 기본 타깃인 <code>x86_64-pc-windows-msvc</code>의 별칭입니다.</li>
<li><code>linux</code>:  Linux의 기본 타깃인 <code>x86_64-unknown-linux-gnu</code>의 별칭입니다.</li>
<li><code>macos</code>:  macOS의 기본 타깃인 <code>aarch64-apple-darwin</code>의 별칭입니다.</li>
<li><code>x86_64-pc-windows-msvc</code>:  64비트 x86 Windows 타깃입니다.</li>
<li><code>aarch64-pc-windows-msvc</code>:  ARM64 Windows 타깃입니다.</li>
<li><code>i686-pc-windows-msvc</code>:  32비트 x86 Windows 타깃입니다.</li>
<li><code>x86_64-unknown-linux-gnu</code>:  x86 Linux 타깃입니다. <code>x86_64-manylinux_2_28</code>과 동일합니다.</li>
<li><code>aarch64-apple-darwin</code>:  Apple Silicon 기기에서 볼 수 있는 ARM 기반 macOS 타깃입니다.</li>
<li><code>x86_64-apple-darwin</code>:  x86 macOS 타깃입니다.</li>
<li><code>aarch64-unknown-linux-gnu</code>:  ARM64 Linux 타깃입니다. <code>aarch64-manylinux_2_28</code>과 동일합니다.</li>
<li><code>aarch64-unknown-linux-musl</code>:  ARM64 Linux 타깃입니다.</li>
<li><code>x86_64-unknown-linux-musl</code>:  <code>x86_64</code> Linux 타깃입니다.</li>
<li><code>riscv64-unknown-linux</code>:  RISCV64 Linux 타깃입니다.</li>
<li><code>x86_64-manylinux2014</code>:  <code>manylinux2014</code> 플랫폼용 <code>x86_64</code> 타깃입니다. <code>x86_64-manylinux_2_17</code>과 동일합니다.</li>
<li><code>x86_64-manylinux_2_17</code>:  <code>manylinux_2_17</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_28</code>:  <code>manylinux_2_28</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_31</code>:  <code>manylinux_2_31</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_32</code>:  <code>manylinux_2_32</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_33</code>:  <code>manylinux_2_33</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_34</code>:  <code>manylinux_2_34</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_35</code>:  <code>manylinux_2_35</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_36</code>:  <code>manylinux_2_36</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_37</code>:  <code>manylinux_2_37</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_38</code>:  <code>manylinux_2_38</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_39</code>:  <code>manylinux_2_39</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_40</code>:  <code>manylinux_2_40</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>aarch64-manylinux2014</code>:  <code>manylinux2014</code> 플랫폼용 ARM64 타깃입니다. <code>aarch64-manylinux_2_17</code>과 동일합니다.</li>
<li><code>aarch64-manylinux_2_17</code>:  <code>manylinux_2_17</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_28</code>:  <code>manylinux_2_28</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_31</code>:  <code>manylinux_2_31</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_32</code>:  <code>manylinux_2_32</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_33</code>:  <code>manylinux_2_33</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_34</code>:  <code>manylinux_2_34</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_35</code>:  <code>manylinux_2_35</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_36</code>:  <code>manylinux_2_36</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_37</code>:  <code>manylinux_2_37</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_38</code>:  <code>manylinux_2_38</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_39</code>:  <code>manylinux_2_39</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_40</code>:  <code>manylinux_2_40</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-linux-android</code>:  ARM64 Android 타깃입니다.</li>
<li><code>x86_64-linux-android</code>:  <code>x86_64</code> Android 타깃입니다.</li>
<li><code>wasm32-pyodide2024</code>:  Pyodide 2024 플랫폼을 사용하는 wasm32 타깃입니다. Python 3.12와 함께 사용하기 위한 것입니다. <a href="https://pyodide.org/en/stable/development/abi/312.html">https://pyodide.org/en/stable/development/abi/312.html</a>을 참고하세요.</li>
<li><code>wasm32-pyodide2025</code>:  Pyodide 2025 플랫폼을 사용하는 wasm32 타깃입니다. Python 3.13과 함께 사용하기 위한 것입니다. <a href="https://pyodide.org/en/stable/development/abi/313.html">https://pyodide.org/en/stable/development/abi/313.html</a>을 참고하세요.</li>
<li><code>wasm32-pyemscripten_2026_0</code>:  <code>pyemscripten_2026_0</code> 플랫폼을 사용하는 wasm32 타깃입니다. Python 3.14와 함께 사용하기 위한 것입니다. <a href="https://pyodide.org/en/stable/development/abi/314.html">https://pyodide.org/en/stable/development/abi/314.html</a>을 참고하세요.</li>
<li><code>arm64-apple-ios</code>:  iOS 기기용 ARM64 타깃입니다.</li>
<li><code>arm64-apple-ios-simulator</code>:  iOS 시뮬레이터용 ARM64 타깃입니다.</li>
<li><code>x86_64-apple-ios-simulator</code>:  iOS 시뮬레이터용 <code>x86_64</code> 타깃입니다.</li>
</ul></dd><dt id="uv-tool-run--quiet"><a href="#uv-tool-run--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-tool-run--refresh"><a href="#uv-tool-run--refresh"><code>--refresh</code></a></dt><dd><p>캐시된 모든 데이터를 새로 고칩니다.</p>
</dd><dt id="uv-tool-run--refresh-package"><a href="#uv-tool-run--refresh-package"><code>--refresh-package</code></a> <i>refresh-package</i></dt><dd><p>특정 패키지의 캐시된 데이터를 새로 고칩니다.</p>
</dd><dt id="uv-tool-run--reinstall"><a href="#uv-tool-run--reinstall"><code>--reinstall</code></a>, <code>--force-reinstall</code></dt><dd><p>이미 설치되어 있는지와 관계없이 모든 패키지를 다시 설치합니다. <code>--refresh</code>를 함께 적용합니다.</p>
</dd><dt id="uv-tool-run--reinstall-package"><a href="#uv-tool-run--reinstall-package"><code>--reinstall-package</code></a> <i>reinstall-package</i></dt><dd><p>이미 설치되어 있는지와 관계없이 특정 패키지를 다시 설치합니다. <code>--refresh-package</code>를 함께 적용합니다.</p>
</dd><dt id="uv-tool-run--require-build-hashes"><a href="#uv-tool-run--require-build-hashes"><code>--require-build-hashes</code></a></dt><dd><p>모든 빌드 의존성에 해시를 요구합니다.</p>
<p>해시는 <code>tool.uv.build-constraint-dependencies</code> 또는 <code>build-system.requires</code>의 URL 프래그먼트(예: <code>#sha256=...</code>)로 제공할 수 있습니다. 런타임 의존성에는 해시를 요구하지 않습니다.</p>
<p>이 옵션은 <code>--require-hashes</code>와 별개입니다. 그 옵션은 <code>uv pip</code> 설치에서는 런타임 요구 사항에 적용되고, <code>uv build</code>에서는 명령줄 빌드 제약 조건에 적용됩니다.</p>
<p>번들로 포함된 <code>uv_build</code> 백엔드는 uv 실행 파일의 일부이므로 uv가 이를 사용할 때는 해시가 필요하지 않습니다. 빌드 격리를 비활성화하면 빌드 의존성이 이미 설치되어 있어야 하며 그 해시는 확인하지 않습니다.</p>
</dd><dt id="uv-tool-run--resolution"><a href="#uv-tool-run--resolution"><code>--resolution</code></a> <i>resolution</i></dt><dd><p>주어진 패키지 요구 사항에 대해 호환되는 여러 버전 중에서 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 각 패키지의 호환되는 최신 버전을 사용합니다(<code>highest</code>).</p>
<p><code>UV_RESOLUTION</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>highest</code>:  각 패키지의 호환되는 가장 높은 버전으로 해석합니다.</li>
<li><code>lowest</code>:  각 패키지의 호환되는 가장 낮은 버전으로 해석합니다.</li>
<li><code>lowest-direct</code>:  직접 의존성은 호환되는 가장 낮은 버전으로, 전이 의존성은 호환되는 가장 높은 버전으로 해석합니다.</li>
</ul></dd><dt id="uv-tool-run--system-certs"><a href="#uv-tool-run--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-tool-run--tls-ca-store"><a href="#uv-tool-run--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-tool-run--torch-backend"><a href="#uv-tool-run--torch-backend"><code>--torch-backend</code></a> <i>torch-backend</i></dt><dd><p>PyTorch 생태계의 패키지를 가져올 때 사용할 백엔드입니다(예: <code>cpu</code>, <code>cu126</code> 또는 <code>auto</code>)</p>
<p>설정하면 uv는 PyTorch 생태계의 패키지에 대해 구성된 인덱스 URL을 무시하고 대신 정의된 백엔드를 사용합니다.</p>
<p>예를 들어 <code>cpu</code>로 설정하면 uv는 CPU 전용 PyTorch 인덱스를 사용하고, <code>cu126</code>으로 설정하면 CUDA 12.6용 PyTorch 인덱스를 사용합니다.</p>
<p><code>auto</code> 모드는 현재 설치된 CUDA 드라이버를 기준으로 적절한 PyTorch 인덱스를 감지하려고 시도합니다.</p>
<p>이 옵션은 미리 보기 상태이며 향후 어떤 릴리스에서든 변경될 수 있습니다.</p>
<p><code>UV_TORCH_BACKEND</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>auto</code>:  운영 체제와 CUDA 드라이버 버전을 기준으로 적절한 PyTorch 인덱스를 선택합니다.</li>
<li><code>cpu</code>:  CPU 전용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu132</code>:  CUDA 13.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu130</code>:  CUDA 13.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu129</code>:  CUDA 12.9용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu128</code>:  CUDA 12.8용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu126</code>:  CUDA 12.6용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu125</code>:  CUDA 12.5용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu124</code>:  CUDA 12.4용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu123</code>:  CUDA 12.3용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu122</code>:  CUDA 12.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu121</code>:  CUDA 12.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu120</code>:  CUDA 12.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu118</code>:  CUDA 11.8용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu117</code>:  CUDA 11.7용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu116</code>:  CUDA 11.6용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu115</code>:  CUDA 11.5용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu114</code>:  CUDA 11.4용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu113</code>:  CUDA 11.3용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu112</code>:  CUDA 11.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu111</code>:  CUDA 11.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu110</code>:  CUDA 11.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu102</code>:  CUDA 10.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu101</code>:  CUDA 10.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu100</code>:  CUDA 10.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu92</code>:  CUDA 9.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu91</code>:  CUDA 9.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu90</code>:  CUDA 9.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu80</code>:  CUDA 8.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm7.2</code>:  ROCm 7.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm7.1</code>:  ROCm 7.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm7.0</code>:  ROCm 7.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm6.4</code>:  ROCm 6.4용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm6.3</code>:  ROCm 6.3용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm6.2.4</code>:  ROCm 6.2.4용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm6.2</code>:  ROCm 6.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm6.1</code>:  ROCm 6.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm6.0</code>:  ROCm 6.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.7</code>:  ROCm 5.7용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.6</code>:  ROCm 5.6용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.5</code>:  ROCm 5.5용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.4.2</code>:  ROCm 5.4.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.4</code>:  ROCm 5.4용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.3</code>:  ROCm 5.3용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.2</code>:  ROCm 5.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.1.1</code>:  ROCm 5.1.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm4.2</code>:  ROCm 4.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm4.1</code>:  ROCm 4.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm4.0.1</code>:  ROCm 4.0.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>xpu</code>:  Intel XPU용 PyTorch 인덱스를 사용합니다.</li>
</ul></dd><dt id="uv-tool-run--upgrade"><a href="#uv-tool-run--upgrade"><code>--upgrade</code></a>, <code>-U</code></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 패키지 업그레이드를 허용합니다. <code>--refresh</code>를 함께 적용합니다.</p>
</dd><dt id="uv-tool-run--upgrade-group"><a href="#uv-tool-run--upgrade-group"><code>--upgrade-group</code></a> <i>upgrade-group</i></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 의존성 그룹에 있는 모든 패키지의 업그레이드를 허용합니다.</p>
</dd><dt id="uv-tool-run--upgrade-package"><a href="#uv-tool-run--upgrade-package"><code>--upgrade-package</code></a>, <code>-P</code> <i>upgrade-package</i></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 특정 패키지의 업그레이드를 허용합니다. <code>--refresh-package</code>를 함께 적용합니다.</p>
</dd><dt id="uv-tool-run--verbose"><a href="#uv-tool-run--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd><dt id="uv-tool-run--with"><a href="#uv-tool-run--with"><code>--with</code></a>, <code>-w</code> <i>with</i></dt><dd><p>주어진 패키지를 설치한 상태로 실행합니다.</p>
</dd><dt id="uv-tool-run--with-editable"><a href="#uv-tool-run--with-editable"><code>--with-editable</code></a> <i>with-editable</i></dt><dd><p>주어진 패키지를 편집 가능 모드로 설치한 상태로 실행합니다.</p>
<p>프로젝트에서 사용하면 이 의존성은 별도의 임시 환경에서 uv 도구의 환경 위에 계층화됩니다. 이 의존성은 지정된 의존성과 충돌해도 됩니다.</p>
</dd><dt id="uv-tool-run--with-requirements"><a href="#uv-tool-run--with-requirements"><code>--with-requirements</code></a> <i>with-requirements</i></dt><dd><p>주어진 파일에 나열된 패키지를 설치한 상태로 실행합니다.</p>
<p>지원되는 형식은 <code>requirements.txt</code>, 인라인 메타데이터가 있는 <code>.py</code> 파일, <code>pylock.toml</code>입니다.</p>
</dd></dl>

### uv tool install

Python 패키지가 제공하는 명령을 설치합니다.

패키지는 uv 도구 디렉터리의 격리된 가상 환경에 설치됩니다. 실행 파일은 도구 실행 파일 디렉터리에 링크됩니다. 이 디렉터리는 XDG 표준에 따라 결정되며 `uv tool dir --bin`으로 확인할 수 있습니다.

도구가 이전에 설치되어 있으면 일반적으로 기존 도구를 교체합니다.

<h3 class="cli-reference">사용법</h3>

```
uv tool install [OPTIONS] <PACKAGE>
```

<h3 class="cli-reference">인수</h3>

<dl class="cli-reference"><dt id="uv-tool-install--package"><a href="#uv-tool-install--package"><code>PACKAGE</code></a></dt><dd><p>명령을 설치할 패키지입니다.</p>
</dd></dl>

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-tool-install--allow-insecure-host"><a href="#uv-tool-install--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-install--build-constraints"><a href="#uv-tool-install--build-constraints"><code>--build-constraints</code></a>, <code>--build-constraint</code>, <code>-b</code> <i>build-constraints</i></dt><dd><p>소스 배포판을 빌드할 때 주어진 요구 사항 파일을 사용하여 빌드 의존성을 제한합니다 [env: <code>UV_BUILD_CONSTRAINT</code>=]</p>
<p>제약 조건 파일은 설치되는 요구 사항의 <em>버전</em>만 제어하는 <code>requirements.txt</code> 형태의 파일입니다. 그러나 제약 조건 파일에 패키지를 포함해도 그 패키지의 설치가 유발되지는 <em>않습니다</em>.</p>
</dd><dt id="uv-tool-install--cache-dir"><a href="#uv-tool-install--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-install--color"><a href="#uv-tool-install--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-tool-install--compile-bytecode"><a href="#uv-tool-install--compile-bytecode"><code>--compile-bytecode</code></a>, <code>--compile</code></dt><dd><p>설치 후 Python 파일을 바이트코드로 컴파일합니다.</p>
<p>기본적으로 uv는 Python(<code>.py</code>) 파일을 바이트코드(<code>__pycache__/*.pyc</code>)로 컴파일하지 않으며, 대신 모듈을 처음 임포트할 때 지연 방식으로 컴파일이 수행됩니다. CLI 애플리케이션이나 Docker 컨테이너처럼 시작 시간이 중요한 사용 사례에서는 이 옵션을 활성화하여 설치 시간이 길어지는 대신 시작 시간을 줄일 수 있습니다.</p>
<p>활성화하면 설치 작업(예: <code>uv pip install</code>)은 설치되거나 다시 설치된 Python 파일을 컴파일합니다. 동기화 작업을 수행하는 명령(예: <code>uv sync</code> 또는 <code>uv run</code>)은 수정되지 않는 패키지를 포함하여 site-packages 디렉터리 전체를 처리합니다.</p>
<p><code>UV_COMPILE_BYTECODE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-install--config-file"><a href="#uv-tool-install--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-install--config-setting"><a href="#uv-tool-install--config-setting"><code>--config-setting</code></a>, <code>--config-settings</code>, <code>-C</code> <i>config-setting</i></dt><dd><p>PEP 517 빌드 백엔드에 전달할 설정으로, <code>KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-tool-install--config-settings-package"><a href="#uv-tool-install--config-settings-package"><code>--config-settings-package</code></a>, <code>--config-settings-package</code> <i>config-settings-package</i></dt><dd><p>특정 패키지의 PEP 517 빌드 백엔드에 전달할 설정으로, <code>PACKAGE:KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-tool-install--constraints"><a href="#uv-tool-install--constraints"><code>--constraints</code></a>, <code>--constraint</code>, <code>-c</code> <i>constraints</i></dt><dd><p>주어진 요구 사항 파일을 사용하여 버전을 제한합니다 [env: <code>UV_CONSTRAINT</code>=]</p>
<p>제약 조건 파일은 설치되는 요구 사항의 <em>버전</em>만 제어하는 <code>requirements.txt</code> 형태의 파일입니다. 그러나 제약 조건 파일에 패키지를 포함해도 그 패키지의 설치가 유발되지는 <em>않습니다</em>.</p>
<p>pip의 <code>--constraint</code> 옵션과 동일합니다.</p>
</dd><dt id="uv-tool-install--default-index"><a href="#uv-tool-install--default-index"><code>--default-index</code></a> <i>default-index</i></dt><dd><p>기본 패키지 인덱스입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--index</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p><code>UV_DEFAULT_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-install--directory"><a href="#uv-tool-install--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-install--editable"><a href="#uv-tool-install--editable"><code>--editable</code></a>, <code>-e</code></dt><dd><p>대상 패키지를 편집 가능 모드로 설치하여, 다시 설치하지 않아도 패키지 소스 디렉터리의 변경 사항이 반영되게 합니다.</p>
</dd><dt id="uv-tool-install--exclude-newer"><a href="#uv-tool-install--exclude-newer"><code>--exclude-newer</code></a> <i>exclude-newer</i></dt><dd><p>후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p>날짜는 패키지 버전의 릴리스 날짜가 아니라 각 개별 배포 아티팩트의 업로드 시각(즉, 각 파일이 패키지 인덱스에 업로드된 시각)과 비교합니다.</p>
<p>RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)을 받습니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p><code>exclude-newer</code>를 비활성화하려면 <code>false</code>를 사용하세요.</p>
<p><code>UV_EXCLUDE_NEWER</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-install--exclude-newer-package"><a href="#uv-tool-install--exclude-newer-package"><code>--exclude-newer-package</code></a> <i>exclude-newer-package</i></dt><dd><p>특정 패키지에 대해 후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p><code>PACKAGE=DATE</code> 형식의 패키지와 날짜 쌍을 받습니다. 여기서 <code>DATE</code>는 RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)입니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-tool-install--excludes"><a href="#uv-tool-install--excludes"><code>--excludes</code></a>, <code>--exclude</code> <i>excludes</i></dt><dd><p>주어진 요구 사항 파일을 사용하여 패키지를 해석에서 제외합니다 [env: <code>UV_EXCLUDE</code>=]</p>
<p>제외 파일은 해석에서 제외할 패키지를 지정하는 <code>requirements.txt</code> 형태의 파일입니다. 패키지를 제외하면 의존성 목록에서 완전히 생략되고, 해석 단계에서 그 패키지의 의존성도 무시됩니다. 제외는 무조건적이므로 요구 사항 지정자와 마커는 무시됩니다. 제공한 파일에 나열된 모든 패키지는 해석된 모든 환경에서 생략됩니다.</p>
</dd><dt id="uv-tool-install--extra-index-url"><a href="#uv-tool-install--extra-index-url"><code>--extra-index-url</code></a> <i>extra-index-url</i></dt><dd><p>(사용 중단: 대신 <code>--index</code>를 사용하세요) <code>--index-url</code>에 더해 사용할 추가 패키지 인덱스 URL입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--index-url</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--extra-index-url</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>UV_EXTRA_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-install--find-links"><a href="#uv-tool-install--find-links"><code>--find-links</code></a>, <code>-f</code> <i>find-links</i></dt><dd><p>레지스트리 인덱스에서 찾은 배포판 외에 후보 배포판을 검색할 위치입니다.</p>
<p>경로인 경우 대상은 최상위 수준에 wheel 파일(<code>.whl</code>) 또는 소스 배포판(예: <code>.tar.gz</code> 또는 <code>.zip</code>) 형태의 패키지를 포함하는 디렉터리여야 합니다.</p>
<p>URL인 경우 페이지는 위에서 설명한 형식을 따르는 패키지 파일 링크의 단순 목록을 포함해야 합니다.</p>
<p><code>UV_FIND_LINKS</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-install--force"><a href="#uv-tool-install--force"><code>--force</code></a></dt><dd><p>도구를 강제로 설치합니다.</p>
<p>도구의 기존 환경을 다시 만들고, 실행 파일 디렉터리에 있는 같은 이름의 기존 진입점을 교체합니다.</p>
</dd><dt id="uv-tool-install--fork-strategy"><a href="#uv-tool-install--fork-strategy"><code>--fork-strategy</code></a> <i>fork-strategy</i></dt><dd><p>Python 버전과 플랫폼에 걸쳐 주어진 패키지의 여러 버전을 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 지원되는 각 Python 버전(<code>requires-python</code>)에 대해 각 패키지의 최신 버전을 선택하도록 최적화하면서, 플랫폼에 걸쳐 선택되는 버전의 수를 최소화합니다.</p>
<p><code>fewest</code>에서는 uv가 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환되는 이전 버전을 선호하여 각 패키지에 대해 선택되는 버전의 수를 최소화합니다.</p>
<p><code>UV_FORK_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>fewest</code>:  각 패키지에 대해 가장 적은 수의 버전을 선택하도록 최적화합니다. 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환된다면 이전 버전을 선호할 수 있습니다.</li>
<li><code>requires-python</code>:  지원되는 각 Python 버전에 대해 각 패키지의 지원되는 최신 버전을 선택하도록 최적화합니다.</li>
</ul></dd><dt id="uv-tool-install--help"><a href="#uv-tool-install--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-tool-install--index"><a href="#uv-tool-install--index"><code>--index</code></a> <i>index</i></dt><dd><p>기본 인덱스에 더해 의존성을 해석할 때 사용할 인덱스입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--default-index</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--index</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p>상대 경로를 인덱스 이름과 구분하려면 Unix에서는 <code>./</code> 또는 <code>../</code>를, Windows에서는 <code>.\\</code>, <code>..\\</code>, <code>./</code> 또는 <code>../</code>를 사용할 수 있습니다.</p>
<p><code>UV_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-install--index-strategy"><a href="#uv-tool-install--index-strategy"><code>--index-strategy</code></a> <i>index-strategy</i></dt><dd><p>여러 인덱스 URL에 대해 해석할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 주어진 패키지를 사용할 수 있는 첫 번째 인덱스에서 멈추고, 해석을 그 첫 번째 인덱스에 있는 것으로 제한합니다(<code>first-index</code>). 이렇게 하면 공격자가 같은 이름의 악성 패키지를 다른 인덱스에 업로드하는 &quot;의존성 혼동(dependency confusion)&quot; 공격을 방지합니다.</p>
<p><code>UV_INDEX_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>first-index</code>:  주어진 패키지 이름에 일치하는 항목을 반환하는 첫 번째 인덱스의 결과만 사용합니다.</li>
<li><code>unsafe-first-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하되, 첫 번째 인덱스의 버전을 모두 소진한 뒤 다음 인덱스로 넘어갑니다.</li>
<li><code>unsafe-best-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하고 발견된 &quot;최선의&quot; 버전을 선호합니다. 패키지 버전이 여러 인덱스에 있으면 첫 번째 인덱스의 항목만 봅니다.</li>
</ul></dd><dt id="uv-tool-install--index-url"><a href="#uv-tool-install--index-url"><code>--index-url</code></a>, <code>-i</code> <i>index-url</i></dt><dd><p>(사용 중단: 대신 <code>--default-index</code>를 사용하세요) Python 패키지 인덱스의 URL입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--extra-index-url</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>UV_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-install--keyring-provider"><a href="#uv-tool-install--keyring-provider"><code>--keyring-provider</code></a> <i>keyring-provider</i></dt><dd><p>인덱스 URL 인증에 <code>keyring</code> 사용을 시도합니다.</p>
<p>현재는 <code>--keyring-provider subprocess</code>만 지원하며, 이는 uv가 <code>keyring</code> CLI를 사용하여 인증을 처리하도록 구성합니다.</p>
<p>기본값은 <code>disabled</code>입니다.</p>
<p><code>UV_KEYRING_PROVIDER</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disabled</code>:  자격 증명 조회에 keyring을 사용하지 않습니다.</li>
<li><code>subprocess</code>:  자격 증명 조회에 <code>keyring</code> 명령을 사용합니다.</li>
</ul></dd><dt id="uv-tool-install--lfs"><a href="#uv-tool-install--lfs"><code>--lfs</code></a></dt><dd><p>Git에서 의존성을 추가할 때 Git LFS를 사용할지 여부입니다.</p>
</dd><dt id="uv-tool-install--link-mode"><a href="#uv-tool-install--link-mode"><code>--link-mode</code></a> <i>link-mode</i></dt><dd><p>전역 캐시에서 패키지를 설치할 때 사용할 방법입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>clone</code>(Copy-on-Write라고도 함)이고, Windows에서는 <code>hardlink</code>입니다.</p>
<p>경고: 심볼릭 링크 링크 모드는 캐시와 대상 환경을 긴밀하게 결합하므로 사용을 권장하지 않습니다. 예를 들어 캐시를 비우면(<code>uv cache clean</code>) 기반이 되는 소스 파일이 제거되어 설치된 모든 패키지가 깨집니다. 심볼릭 링크는 주의해서 사용하세요.</p>
<p><code>UV_LINK_MODE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>clone</code>:  소스의 패키지를 대상으로 클론(즉, copy-on-write)합니다.</li>
<li><code>copy</code>:  소스의 패키지를 대상으로 복사합니다.</li>
<li><code>hardlink</code>:  소스의 패키지를 대상으로 하드 링크합니다.</li>
<li><code>symlink</code>:  소스의 패키지를 대상으로 심볼릭 링크합니다.</li>
</ul></dd><dt id="uv-tool-install--managed-python"><a href="#uv-tool-install--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-tool-install--no-binary"><a href="#uv-tool-install--no-binary"><code>--no-binary</code></a></dt><dd><p>미리 빌드된 wheel을 설치하지 않습니다.</p>
<p>주어진 패키지는 소스에서 빌드되어 설치됩니다. 리졸버는 가능한 경우 패키지 메타데이터를 추출하기 위해 여전히 미리 빌드된 wheel을 사용합니다.</p>
<p><code>UV_NO_BINARY</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-install--no-binary-package"><a href="#uv-tool-install--no-binary-package"><code>--no-binary-package</code></a> <i>no-binary-package</i></dt><dd><p>특정 패키지에 대해 미리 빌드된 wheel을 설치하지 않습니다 [env: <code>UV_NO_BINARY_PACKAGE</code>=]</p>
<p>패키지 이름은 환경과 구성의 목록에 추가됩니다. 그 목록과 명령줄에서 앞서 지정한 패키지 이름을 지우려면 <code>:none:</code>을 사용하세요.</p>
</dd><dt id="uv-tool-install--no-build"><a href="#uv-tool-install--no-build"><code>--no-build</code></a></dt><dd><p>소스 배포판을 빌드하지 않습니다.</p>
<p>활성화하면 uv는 이전에 빌드한 소스 배포판의 캐시된 wheel을 재사용하지만, 소스 배포판을 빌드해야 하는 작업은 오류와 함께 종료됩니다. 워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다. 또한 uv는 편집 가능한 요구 사항도 계속 빌드하며, 해당 빌드 백엔드는 임의의 Python 코드를 실행할 수 있습니다.</p>
<p><code>UV_NO_BUILD</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-install--no-build-isolation"><a href="#uv-tool-install--no-build-isolation"><code>--no-build-isolation</code></a></dt><dd><p>소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
<p><code>UV_NO_BUILD_ISOLATION</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-install--no-build-isolation-package"><a href="#uv-tool-install--no-build-isolation-package"><code>--no-build-isolation-package</code></a> <i>no-build-isolation-package</i></dt><dd><p>특정 패키지의 소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 해당 패키지의 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
</dd><dt id="uv-tool-install--no-build-package"><a href="#uv-tool-install--no-build-package"><code>--no-build-package</code></a> <i>no-build-package</i></dt><dd><p>특정 패키지의 소스 배포판을 빌드하지 않습니다 [env: <code>UV_NO_BUILD_PACKAGE</code>=]</p>
<p>워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다.</p>
<p>패키지 이름은 환경과 구성의 목록에 추가됩니다. 그 목록과 명령줄에서 앞서 지정한 패키지 이름을 지우려면 <code>:none:</code>을 사용하세요.</p>
</dd><dt id="uv-tool-install--no-cache"><a href="#uv-tool-install--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-install--no-config"><a href="#uv-tool-install--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-install--no-index"><a href="#uv-tool-install--no-index"><code>--no-index</code></a></dt><dd><p>레지스트리 인덱스(예: PyPI)를 무시하고, 대신 직접 URL 의존성과 <code>--find-links</code>로 제공한 의존성에 의존합니다.</p>
</dd><dt id="uv-tool-install--no-managed-python"><a href="#uv-tool-install--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-tool-install--no-progress"><a href="#uv-tool-install--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-tool-install--no-python-downloads"><a href="#uv-tool-install--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-tool-install--no-require-build-hashes"><a href="#uv-tool-install--no-require-build-hashes"><code>--no-require-build-hashes</code></a></dt><dd><p>모든 빌드 의존성에 해시를 요구하지는 않습니다.</p>
</dd><dt id="uv-tool-install--no-sources"><a href="#uv-tool-install--no-sources"><code>--no-sources</code></a></dt><dd><p>의존성을 해석할 때 <code>tool.uv.sources</code> 테이블을 무시합니다. 워크스페이스, Git, URL 또는 로컬 경로 소스를 사용하는 대신 표준을 준수하는 게시 가능한 패키지 메타데이터를 기준으로 잠그는 데 사용합니다.</p>
<p><code>UV_NO_SOURCES</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-install--no-sources-package"><a href="#uv-tool-install--no-sources-package"><code>--no-sources-package</code></a> <i>no-sources-package</i></dt><dd><p>지정한 패키지에 대해 <code>tool.uv.sources</code> 테이블의 소스를 사용하지 않습니다 [env: <code>UV_NO_SOURCES_PACKAGE</code>=]</p>
</dd><dt id="uv-tool-install--offline"><a href="#uv-tool-install--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-tool-install--overrides"><a href="#uv-tool-install--overrides"><code>--overrides</code></a>, <code>--override</code> <i>overrides</i></dt><dd><p>주어진 요구 사항 파일을 사용하여 버전을 재정의합니다 [env: <code>UV_OVERRIDE</code>=]</p>
<p>재정의 파일은 구성 패키지가 선언한 요구 사항과 관계없이, 그리고 잘못된 해석으로 간주될지와 관계없이 요구 사항의 특정 버전을 강제로 설치하는 <code>requirements.txt</code> 형태의 파일입니다.</p>
<p>제약 조건은 구성 패키지의 요구 사항과 결합된다는 점에서 <em>추가적</em>인 반면, 재정의는 구성 패키지의 요구 사항을 완전히 대체한다는 점에서 <em>절대적</em>입니다.</p>
</dd><dt id="uv-tool-install--prerelease"><a href="#uv-tool-install--prerelease"><code>--prerelease</code></a> <i>prerelease</i></dt><dd><p>사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 안정 버전 후보를 선호하며, 활성 제약 조건을 충족하는 모든 안정 버전 후보가 거부된 뒤에만 사전 릴리스로 대체합니다(<code>if-necessary</code>).</p>
<p><code>UV_PRERELEASE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disallow</code>:  모든 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>allow</code>:  모든 사전 릴리스 버전을 허용합니다.</li>
<li><code>if-necessary</code>:  안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다.</li>
<li><code>explicit</code>:  명시적인 사전 릴리스 지정자가 있는 직접 관리하는(first-party) 패키지에 대해 안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다. 다른 모든 패키지에는 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>if-necessary-or-explicit</code>:  <code>if-necessary</code>의 사용 중단된 별칭입니다.</li>
</ul></dd><dt id="uv-tool-install--prerelease-package"><a href="#uv-tool-install--prerelease-package"><code>--prerelease-package</code></a> <i>prerelease-package</i></dt><dd><p>특정 패키지의 사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p><code>PACKAGE=MODE</code> 형식의 패키지와 모드 쌍을 받습니다. 여기서 <code>MODE</code>는 <code>--prerelease</code>가 받는 모든 값입니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-tool-install--project"><a href="#uv-tool-install--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-install--python"><a href="#uv-tool-install--python"><code>--python</code></a>, <code>-p</code> <i>python</i></dt><dd><p>도구 환경을 구축하는 데 사용할 Python 인터프리터입니다.</p>
<p>Python 검색과 지원되는 요청 형식에 대한 자세한 내용은 <a href="#uv-python">uv python</a>을 참고하세요.</p>
<p><code>UV_PYTHON</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-install--python-platform"><a href="#uv-tool-install--python-platform"><code>--python-platform</code></a> <i>python-platform</i></dt><dd><p>요구 사항을 설치할 대상 플랫폼입니다.</p>
<p><code>x86_64-unknown-linux-gnu</code> 또는 <code>aarch64-apple-darwin</code>처럼 대상 플랫폼을 CPU, 공급업체, 운영 체제 이름으로 설명하는 문자열인 &quot;타깃 트리플(target triple)&quot;로 나타냅니다.</p>
<p>macOS(Darwin)를 대상으로 할 때 기본 최소 버전은 <code>13.0</code>입니다. 다른 최소 버전(예: <code>14.0</code>)을 지정하려면 <code>MACOSX_DEPLOYMENT_TARGET</code>을 사용하세요.</p>
<p>iOS를 대상으로 할 때 기본 최소 버전은 <code>13.0</code>입니다. 다른 최소 버전(예: <code>14.0</code>)을 지정하려면 <code>IPHONEOS_DEPLOYMENT_TARGET</code>을 사용하세요.</p>
<p>Android를 대상으로 할 때 기본 최소 Android API 수준은 <code>24</code>입니다. 다른 최소 버전(예: <code>26</code>)을 지정하려면 <code>ANDROID_API_LEVEL</code>을 사용하세요.</p>
<p>경고: 지정하면 uv는 <em>대상</em> 플랫폼과 호환되는 wheel을 선택하므로, 설치된 배포판이 <em>현재</em> 플랫폼과 호환되지 않을 수 있습니다. 반대로 소스에서 빌드한 배포판은 <em>현재</em> 플랫폼용으로 빌드되므로 <em>대상</em> 플랫폼과 호환되지 않을 수 있습니다. <code>--python-platform</code> 옵션은 고급 사용 사례를 위한 것입니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>windows</code>:  Windows의 기본 타깃인 <code>x86_64-pc-windows-msvc</code>의 별칭입니다.</li>
<li><code>linux</code>:  Linux의 기본 타깃인 <code>x86_64-unknown-linux-gnu</code>의 별칭입니다.</li>
<li><code>macos</code>:  macOS의 기본 타깃인 <code>aarch64-apple-darwin</code>의 별칭입니다.</li>
<li><code>x86_64-pc-windows-msvc</code>:  64비트 x86 Windows 타깃입니다.</li>
<li><code>aarch64-pc-windows-msvc</code>:  ARM64 Windows 타깃입니다.</li>
<li><code>i686-pc-windows-msvc</code>:  32비트 x86 Windows 타깃입니다.</li>
<li><code>x86_64-unknown-linux-gnu</code>:  x86 Linux 타깃입니다. <code>x86_64-manylinux_2_28</code>과 동일합니다.</li>
<li><code>aarch64-apple-darwin</code>:  Apple Silicon 기기에서 볼 수 있는 ARM 기반 macOS 타깃입니다.</li>
<li><code>x86_64-apple-darwin</code>:  x86 macOS 타깃입니다.</li>
<li><code>aarch64-unknown-linux-gnu</code>:  ARM64 Linux 타깃입니다. <code>aarch64-manylinux_2_28</code>과 동일합니다.</li>
<li><code>aarch64-unknown-linux-musl</code>:  ARM64 Linux 타깃입니다.</li>
<li><code>x86_64-unknown-linux-musl</code>:  <code>x86_64</code> Linux 타깃입니다.</li>
<li><code>riscv64-unknown-linux</code>:  RISCV64 Linux 타깃입니다.</li>
<li><code>x86_64-manylinux2014</code>:  <code>manylinux2014</code> 플랫폼용 <code>x86_64</code> 타깃입니다. <code>x86_64-manylinux_2_17</code>과 동일합니다.</li>
<li><code>x86_64-manylinux_2_17</code>:  <code>manylinux_2_17</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_28</code>:  <code>manylinux_2_28</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_31</code>:  <code>manylinux_2_31</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_32</code>:  <code>manylinux_2_32</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_33</code>:  <code>manylinux_2_33</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_34</code>:  <code>manylinux_2_34</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_35</code>:  <code>manylinux_2_35</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_36</code>:  <code>manylinux_2_36</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_37</code>:  <code>manylinux_2_37</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_38</code>:  <code>manylinux_2_38</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_39</code>:  <code>manylinux_2_39</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_40</code>:  <code>manylinux_2_40</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>aarch64-manylinux2014</code>:  <code>manylinux2014</code> 플랫폼용 ARM64 타깃입니다. <code>aarch64-manylinux_2_17</code>과 동일합니다.</li>
<li><code>aarch64-manylinux_2_17</code>:  <code>manylinux_2_17</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_28</code>:  <code>manylinux_2_28</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_31</code>:  <code>manylinux_2_31</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_32</code>:  <code>manylinux_2_32</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_33</code>:  <code>manylinux_2_33</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_34</code>:  <code>manylinux_2_34</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_35</code>:  <code>manylinux_2_35</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_36</code>:  <code>manylinux_2_36</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_37</code>:  <code>manylinux_2_37</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_38</code>:  <code>manylinux_2_38</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_39</code>:  <code>manylinux_2_39</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_40</code>:  <code>manylinux_2_40</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-linux-android</code>:  ARM64 Android 타깃입니다.</li>
<li><code>x86_64-linux-android</code>:  <code>x86_64</code> Android 타깃입니다.</li>
<li><code>wasm32-pyodide2024</code>:  Pyodide 2024 플랫폼을 사용하는 wasm32 타깃입니다. Python 3.12와 함께 사용하기 위한 것입니다. <a href="https://pyodide.org/en/stable/development/abi/312.html">https://pyodide.org/en/stable/development/abi/312.html</a>을 참고하세요.</li>
<li><code>wasm32-pyodide2025</code>:  Pyodide 2025 플랫폼을 사용하는 wasm32 타깃입니다. Python 3.13과 함께 사용하기 위한 것입니다. <a href="https://pyodide.org/en/stable/development/abi/313.html">https://pyodide.org/en/stable/development/abi/313.html</a>을 참고하세요.</li>
<li><code>wasm32-pyemscripten_2026_0</code>:  <code>pyemscripten_2026_0</code> 플랫폼을 사용하는 wasm32 타깃입니다. Python 3.14와 함께 사용하기 위한 것입니다. <a href="https://pyodide.org/en/stable/development/abi/314.html">https://pyodide.org/en/stable/development/abi/314.html</a>을 참고하세요.</li>
<li><code>arm64-apple-ios</code>:  iOS 기기용 ARM64 타깃입니다.</li>
<li><code>arm64-apple-ios-simulator</code>:  iOS 시뮬레이터용 ARM64 타깃입니다.</li>
<li><code>x86_64-apple-ios-simulator</code>:  iOS 시뮬레이터용 <code>x86_64</code> 타깃입니다.</li>
</ul></dd><dt id="uv-tool-install--quiet"><a href="#uv-tool-install--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-tool-install--refresh"><a href="#uv-tool-install--refresh"><code>--refresh</code></a></dt><dd><p>캐시된 모든 데이터를 새로 고칩니다.</p>
</dd><dt id="uv-tool-install--refresh-package"><a href="#uv-tool-install--refresh-package"><code>--refresh-package</code></a> <i>refresh-package</i></dt><dd><p>특정 패키지의 캐시된 데이터를 새로 고칩니다.</p>
</dd><dt id="uv-tool-install--reinstall"><a href="#uv-tool-install--reinstall"><code>--reinstall</code></a>, <code>--force-reinstall</code></dt><dd><p>이미 설치되어 있는지와 관계없이 모든 패키지를 다시 설치합니다. <code>--refresh</code>를 함께 적용합니다.</p>
</dd><dt id="uv-tool-install--reinstall-package"><a href="#uv-tool-install--reinstall-package"><code>--reinstall-package</code></a> <i>reinstall-package</i></dt><dd><p>이미 설치되어 있는지와 관계없이 특정 패키지를 다시 설치합니다. <code>--refresh-package</code>를 함께 적용합니다.</p>
</dd><dt id="uv-tool-install--require-build-hashes"><a href="#uv-tool-install--require-build-hashes"><code>--require-build-hashes</code></a></dt><dd><p>모든 빌드 의존성에 해시를 요구합니다.</p>
<p>해시는 <code>tool.uv.build-constraint-dependencies</code> 또는 <code>build-system.requires</code>의 URL 프래그먼트(예: <code>#sha256=...</code>)로 제공할 수 있습니다. 런타임 의존성에는 해시를 요구하지 않습니다.</p>
<p>이 옵션은 <code>--require-hashes</code>와 별개입니다. 그 옵션은 <code>uv pip</code> 설치에서는 런타임 요구 사항에 적용되고, <code>uv build</code>에서는 명령줄 빌드 제약 조건에 적용됩니다.</p>
<p>번들로 포함된 <code>uv_build</code> 백엔드는 uv 실행 파일의 일부이므로 uv가 이를 사용할 때는 해시가 필요하지 않습니다. 빌드 격리를 비활성화하면 빌드 의존성이 이미 설치되어 있어야 하며 그 해시는 확인하지 않습니다.</p>
</dd><dt id="uv-tool-install--resolution"><a href="#uv-tool-install--resolution"><code>--resolution</code></a> <i>resolution</i></dt><dd><p>주어진 패키지 요구 사항에 대해 호환되는 여러 버전 중에서 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 각 패키지의 호환되는 최신 버전을 사용합니다(<code>highest</code>).</p>
<p><code>UV_RESOLUTION</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>highest</code>:  각 패키지의 호환되는 가장 높은 버전으로 해석합니다.</li>
<li><code>lowest</code>:  각 패키지의 호환되는 가장 낮은 버전으로 해석합니다.</li>
<li><code>lowest-direct</code>:  직접 의존성은 호환되는 가장 낮은 버전으로, 전이 의존성은 호환되는 가장 높은 버전으로 해석합니다.</li>
</ul></dd><dt id="uv-tool-install--system-certs"><a href="#uv-tool-install--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-tool-install--tls-ca-store"><a href="#uv-tool-install--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-tool-install--torch-backend"><a href="#uv-tool-install--torch-backend"><code>--torch-backend</code></a> <i>torch-backend</i></dt><dd><p>PyTorch 생태계의 패키지를 가져올 때 사용할 백엔드입니다(예: <code>cpu</code>, <code>cu126</code> 또는 <code>auto</code>)</p>
<p>설정하면 uv는 PyTorch 생태계의 패키지에 대해 구성된 인덱스 URL을 무시하고 대신 정의된 백엔드를 사용합니다.</p>
<p>예를 들어 <code>cpu</code>로 설정하면 uv는 CPU 전용 PyTorch 인덱스를 사용하고, <code>cu126</code>으로 설정하면 CUDA 12.6용 PyTorch 인덱스를 사용합니다.</p>
<p><code>auto</code> 모드는 현재 설치된 CUDA 드라이버를 기준으로 적절한 PyTorch 인덱스를 감지하려고 시도합니다.</p>
<p>이 옵션은 미리 보기 상태이며 향후 어떤 릴리스에서든 변경될 수 있습니다.</p>
<p><code>UV_TORCH_BACKEND</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>auto</code>:  운영 체제와 CUDA 드라이버 버전을 기준으로 적절한 PyTorch 인덱스를 선택합니다.</li>
<li><code>cpu</code>:  CPU 전용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu132</code>:  CUDA 13.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu130</code>:  CUDA 13.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu129</code>:  CUDA 12.9용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu128</code>:  CUDA 12.8용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu126</code>:  CUDA 12.6용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu125</code>:  CUDA 12.5용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu124</code>:  CUDA 12.4용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu123</code>:  CUDA 12.3용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu122</code>:  CUDA 12.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu121</code>:  CUDA 12.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu120</code>:  CUDA 12.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu118</code>:  CUDA 11.8용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu117</code>:  CUDA 11.7용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu116</code>:  CUDA 11.6용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu115</code>:  CUDA 11.5용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu114</code>:  CUDA 11.4용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu113</code>:  CUDA 11.3용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu112</code>:  CUDA 11.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu111</code>:  CUDA 11.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu110</code>:  CUDA 11.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu102</code>:  CUDA 10.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu101</code>:  CUDA 10.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu100</code>:  CUDA 10.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu92</code>:  CUDA 9.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu91</code>:  CUDA 9.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu90</code>:  CUDA 9.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu80</code>:  CUDA 8.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm7.2</code>:  ROCm 7.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm7.1</code>:  ROCm 7.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm7.0</code>:  ROCm 7.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm6.4</code>:  ROCm 6.4용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm6.3</code>:  ROCm 6.3용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm6.2.4</code>:  ROCm 6.2.4용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm6.2</code>:  ROCm 6.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm6.1</code>:  ROCm 6.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm6.0</code>:  ROCm 6.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.7</code>:  ROCm 5.7용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.6</code>:  ROCm 5.6용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.5</code>:  ROCm 5.5용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.4.2</code>:  ROCm 5.4.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.4</code>:  ROCm 5.4용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.3</code>:  ROCm 5.3용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.2</code>:  ROCm 5.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.1.1</code>:  ROCm 5.1.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm4.2</code>:  ROCm 4.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm4.1</code>:  ROCm 4.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm4.0.1</code>:  ROCm 4.0.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>xpu</code>:  Intel XPU용 PyTorch 인덱스를 사용합니다.</li>
</ul></dd><dt id="uv-tool-install--upgrade"><a href="#uv-tool-install--upgrade"><code>--upgrade</code></a>, <code>-U</code></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 패키지 업그레이드를 허용합니다. <code>--refresh</code>를 함께 적용합니다.</p>
</dd><dt id="uv-tool-install--upgrade-group"><a href="#uv-tool-install--upgrade-group"><code>--upgrade-group</code></a> <i>upgrade-group</i></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 의존성 그룹에 있는 모든 패키지의 업그레이드를 허용합니다.</p>
</dd><dt id="uv-tool-install--upgrade-package"><a href="#uv-tool-install--upgrade-package"><code>--upgrade-package</code></a>, <code>-P</code> <i>upgrade-package</i></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 특정 패키지의 업그레이드를 허용합니다. <code>--refresh-package</code>를 함께 적용합니다.</p>
</dd><dt id="uv-tool-install--verbose"><a href="#uv-tool-install--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd><dt id="uv-tool-install--with"><a href="#uv-tool-install--with"><code>--with</code></a>, <code>-w</code> <i>with</i></dt><dd><p>다음 추가 요구 사항을 포함합니다.</p>
</dd><dt id="uv-tool-install--with-editable"><a href="#uv-tool-install--with-editable"><code>--with-editable</code></a> <i>with-editable</i></dt><dd><p>주어진 패키지를 편집 가능 모드로 포함합니다.</p>
</dd><dt id="uv-tool-install--with-executables-from"><a href="#uv-tool-install--with-executables-from"><code>--with-executables-from</code></a> <i>with-executables-from</i></dt><dd><p>다음 패키지의 실행 파일을 설치합니다.</p>
</dd><dt id="uv-tool-install--with-requirements"><a href="#uv-tool-install--with-requirements"><code>--with-requirements</code></a> <i>with-requirements</i></dt><dd><p>주어진 파일에 나열된 패키지를 설치한 상태로 실행합니다.</p>
<p>지원되는 형식은 <code>requirements.txt</code>, 인라인 메타데이터가 있는 <code>.py</code> 파일, <code>pylock.toml</code>입니다.</p>
</dd></dl>

### uv tool upgrade

설치된 도구를 업그레이드합니다.

버전 제약 조건을 지정하여 도구를 설치했다면 업그레이드할 때도 그 제약 조건이 적용됩니다. 원래 지정한 제약 조건을 넘어 도구를 업그레이드하려면 `uv tool install`을 다시 사용하세요.

`--prerelease allow`로 도구를 설치했다면 업그레이드에서도 사전 릴리스를 허용합니다.

<h3 class="cli-reference">사용법</h3>

```
uv tool upgrade [OPTIONS] <NAME>...
```

<h3 class="cli-reference">인수</h3>

<dl class="cli-reference"><dt id="uv-tool-upgrade--name"><a href="#uv-tool-upgrade--name"><code>NAME</code></a></dt><dd><p>업그레이드할 도구의 이름과 선택적 버전 지정자입니다.</p>
</dd></dl>

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-tool-upgrade--all"><a href="#uv-tool-upgrade--all"><code>--all</code></a></dt><dd><p>모든 도구를 업그레이드합니다.</p>
</dd><dt id="uv-tool-upgrade--allow-insecure-host"><a href="#uv-tool-upgrade--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-upgrade--cache-dir"><a href="#uv-tool-upgrade--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-upgrade--color"><a href="#uv-tool-upgrade--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-tool-upgrade--compile-bytecode"><a href="#uv-tool-upgrade--compile-bytecode"><code>--compile-bytecode</code></a>, <code>--compile</code></dt><dd><p>설치 후 Python 파일을 바이트코드로 컴파일합니다.</p>
<p>기본적으로 uv는 Python(<code>.py</code>) 파일을 바이트코드(<code>__pycache__/*.pyc</code>)로 컴파일하지 않으며, 대신 모듈을 처음 임포트할 때 지연 방식으로 컴파일이 수행됩니다. CLI 애플리케이션이나 Docker 컨테이너처럼 시작 시간이 중요한 사용 사례에서는 이 옵션을 활성화하여 설치 시간이 길어지는 대신 시작 시간을 줄일 수 있습니다.</p>
<p>활성화하면 설치 작업(예: <code>uv pip install</code>)은 설치되거나 다시 설치된 Python 파일을 컴파일합니다. 동기화 작업을 수행하는 명령(예: <code>uv sync</code> 또는 <code>uv run</code>)은 수정되지 않는 패키지를 포함하여 site-packages 디렉터리 전체를 처리합니다.</p>
<p><code>UV_COMPILE_BYTECODE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-upgrade--config-file"><a href="#uv-tool-upgrade--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-upgrade--config-setting"><a href="#uv-tool-upgrade--config-setting"><code>--config-setting</code></a>, <code>--config-settings</code>, <code>-C</code> <i>config-setting</i></dt><dd><p>PEP 517 빌드 백엔드에 전달할 설정으로, <code>KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-tool-upgrade--config-setting-package"><a href="#uv-tool-upgrade--config-setting-package"><code>--config-setting-package</code></a>, <code>--config-settings-package</code> <i>config-setting-package</i></dt><dd><p>특정 패키지의 PEP 517 빌드 백엔드에 전달할 설정으로, <code>PACKAGE:KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-tool-upgrade--default-index"><a href="#uv-tool-upgrade--default-index"><code>--default-index</code></a> <i>default-index</i></dt><dd><p>기본 패키지 인덱스입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--index</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p><code>UV_DEFAULT_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-upgrade--directory"><a href="#uv-tool-upgrade--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-upgrade--exclude-newer"><a href="#uv-tool-upgrade--exclude-newer"><code>--exclude-newer</code></a> <i>exclude-newer</i></dt><dd><p>후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p>날짜는 패키지 버전의 릴리스 날짜가 아니라 각 개별 배포 아티팩트의 업로드 시각(즉, 각 파일이 패키지 인덱스에 업로드된 시각)과 비교합니다.</p>
<p>RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)을 받습니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p><code>exclude-newer</code>를 비활성화하려면 <code>false</code>를 사용하세요.</p>
<p><code>UV_EXCLUDE_NEWER</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-upgrade--exclude-newer-package"><a href="#uv-tool-upgrade--exclude-newer-package"><code>--exclude-newer-package</code></a> <i>exclude-newer-package</i></dt><dd><p>특정 패키지에 대해 후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p><code>PACKAGE=DATE</code> 형식의 패키지와 날짜 쌍을 받습니다. 여기서 <code>DATE</code>는 RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)입니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-tool-upgrade--extra-index-url"><a href="#uv-tool-upgrade--extra-index-url"><code>--extra-index-url</code></a> <i>extra-index-url</i></dt><dd><p>(사용 중단: 대신 <code>--index</code>를 사용하세요) <code>--index-url</code>에 더해 사용할 추가 패키지 인덱스 URL입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--index-url</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--extra-index-url</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>UV_EXTRA_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-upgrade--find-links"><a href="#uv-tool-upgrade--find-links"><code>--find-links</code></a>, <code>-f</code> <i>find-links</i></dt><dd><p>레지스트리 인덱스에서 찾은 배포판 외에 후보 배포판을 검색할 위치입니다.</p>
<p>경로인 경우 대상은 최상위 수준에 wheel 파일(<code>.whl</code>) 또는 소스 배포판(예: <code>.tar.gz</code> 또는 <code>.zip</code>) 형태의 패키지를 포함하는 디렉터리여야 합니다.</p>
<p>URL인 경우 페이지는 위에서 설명한 형식을 따르는 패키지 파일 링크의 단순 목록을 포함해야 합니다.</p>
<p><code>UV_FIND_LINKS</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-upgrade--fork-strategy"><a href="#uv-tool-upgrade--fork-strategy"><code>--fork-strategy</code></a> <i>fork-strategy</i></dt><dd><p>Python 버전과 플랫폼에 걸쳐 주어진 패키지의 여러 버전을 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 지원되는 각 Python 버전(<code>requires-python</code>)에 대해 각 패키지의 최신 버전을 선택하도록 최적화하면서, 플랫폼에 걸쳐 선택되는 버전의 수를 최소화합니다.</p>
<p><code>fewest</code>에서는 uv가 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환되는 이전 버전을 선호하여 각 패키지에 대해 선택되는 버전의 수를 최소화합니다.</p>
<p><code>UV_FORK_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>fewest</code>:  각 패키지에 대해 가장 적은 수의 버전을 선택하도록 최적화합니다. 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환된다면 이전 버전을 선호할 수 있습니다.</li>
<li><code>requires-python</code>:  지원되는 각 Python 버전에 대해 각 패키지의 지원되는 최신 버전을 선택하도록 최적화합니다.</li>
</ul></dd><dt id="uv-tool-upgrade--help"><a href="#uv-tool-upgrade--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-tool-upgrade--index"><a href="#uv-tool-upgrade--index"><code>--index</code></a> <i>index</i></dt><dd><p>기본 인덱스에 더해 의존성을 해석할 때 사용할 인덱스입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--default-index</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--index</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p>상대 경로를 인덱스 이름과 구분하려면 Unix에서는 <code>./</code> 또는 <code>../</code>를, Windows에서는 <code>.\\</code>, <code>..\\</code>, <code>./</code> 또는 <code>../</code>를 사용할 수 있습니다.</p>
<p><code>UV_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-upgrade--index-strategy"><a href="#uv-tool-upgrade--index-strategy"><code>--index-strategy</code></a> <i>index-strategy</i></dt><dd><p>여러 인덱스 URL에 대해 해석할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 주어진 패키지를 사용할 수 있는 첫 번째 인덱스에서 멈추고, 해석을 그 첫 번째 인덱스에 있는 것으로 제한합니다(<code>first-index</code>). 이렇게 하면 공격자가 같은 이름의 악성 패키지를 다른 인덱스에 업로드하는 &quot;의존성 혼동(dependency confusion)&quot; 공격을 방지합니다.</p>
<p><code>UV_INDEX_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>first-index</code>:  주어진 패키지 이름에 일치하는 항목을 반환하는 첫 번째 인덱스의 결과만 사용합니다.</li>
<li><code>unsafe-first-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하되, 첫 번째 인덱스의 버전을 모두 소진한 뒤 다음 인덱스로 넘어갑니다.</li>
<li><code>unsafe-best-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하고 발견된 &quot;최선의&quot; 버전을 선호합니다. 패키지 버전이 여러 인덱스에 있으면 첫 번째 인덱스의 항목만 봅니다.</li>
</ul></dd><dt id="uv-tool-upgrade--index-url"><a href="#uv-tool-upgrade--index-url"><code>--index-url</code></a>, <code>-i</code> <i>index-url</i></dt><dd><p>(사용 중단: 대신 <code>--default-index</code>를 사용하세요) Python 패키지 인덱스의 URL입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--extra-index-url</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>UV_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-upgrade--keyring-provider"><a href="#uv-tool-upgrade--keyring-provider"><code>--keyring-provider</code></a> <i>keyring-provider</i></dt><dd><p>인덱스 URL 인증에 <code>keyring</code> 사용을 시도합니다.</p>
<p>현재는 <code>--keyring-provider subprocess</code>만 지원하며, 이는 uv가 <code>keyring</code> CLI를 사용하여 인증을 처리하도록 구성합니다.</p>
<p>기본값은 <code>disabled</code>입니다.</p>
<p><code>UV_KEYRING_PROVIDER</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disabled</code>:  자격 증명 조회에 keyring을 사용하지 않습니다.</li>
<li><code>subprocess</code>:  자격 증명 조회에 <code>keyring</code> 명령을 사용합니다.</li>
</ul></dd><dt id="uv-tool-upgrade--link-mode"><a href="#uv-tool-upgrade--link-mode"><code>--link-mode</code></a> <i>link-mode</i></dt><dd><p>전역 캐시에서 패키지를 설치할 때 사용할 방법입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>clone</code>(Copy-on-Write라고도 함)이고, Windows에서는 <code>hardlink</code>입니다.</p>
<p>경고: 심볼릭 링크 링크 모드는 캐시와 대상 환경을 긴밀하게 결합하므로 사용을 권장하지 않습니다. 예를 들어 캐시를 비우면(<code>uv cache clean</code>) 기반이 되는 소스 파일이 제거되어 설치된 모든 패키지가 깨집니다. 심볼릭 링크는 주의해서 사용하세요.</p>
<p><code>UV_LINK_MODE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>clone</code>:  소스의 패키지를 대상으로 클론(즉, copy-on-write)합니다.</li>
<li><code>copy</code>:  소스의 패키지를 대상으로 복사합니다.</li>
<li><code>hardlink</code>:  소스의 패키지를 대상으로 하드 링크합니다.</li>
<li><code>symlink</code>:  소스의 패키지를 대상으로 심볼릭 링크합니다.</li>
</ul></dd><dt id="uv-tool-upgrade--managed-python"><a href="#uv-tool-upgrade--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-tool-upgrade--no-binary"><a href="#uv-tool-upgrade--no-binary"><code>--no-binary</code></a></dt><dd><p>미리 빌드된 wheel을 설치하지 않습니다.</p>
<p>주어진 패키지는 소스에서 빌드되어 설치됩니다. 리졸버는 가능한 경우 패키지 메타데이터를 추출하기 위해 여전히 미리 빌드된 wheel을 사용합니다.</p>
<p><code>UV_NO_BINARY</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-upgrade--no-binary-package"><a href="#uv-tool-upgrade--no-binary-package"><code>--no-binary-package</code></a> <i>no-binary-package</i></dt><dd><p>특정 패키지에 대해 미리 빌드된 wheel을 설치하지 않습니다 [env: <code>UV_NO_BINARY_PACKAGE</code>=]</p>
<p>패키지 이름은 환경과 구성의 목록에 추가됩니다. 그 목록과 명령줄에서 앞서 지정한 패키지 이름을 지우려면 <code>:none:</code>을 사용하세요.</p>
</dd><dt id="uv-tool-upgrade--no-build"><a href="#uv-tool-upgrade--no-build"><code>--no-build</code></a></dt><dd><p>소스 배포판을 빌드하지 않습니다.</p>
<p>활성화하면 uv는 이전에 빌드한 소스 배포판의 캐시된 wheel을 재사용하지만, 소스 배포판을 빌드해야 하는 작업은 오류와 함께 종료됩니다. 워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다. 또한 uv는 편집 가능한 요구 사항도 계속 빌드하며, 해당 빌드 백엔드는 임의의 Python 코드를 실행할 수 있습니다.</p>
<p><code>UV_NO_BUILD</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-upgrade--no-build-isolation"><a href="#uv-tool-upgrade--no-build-isolation"><code>--no-build-isolation</code></a></dt><dd><p>소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
<p><code>UV_NO_BUILD_ISOLATION</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-upgrade--no-build-isolation-package"><a href="#uv-tool-upgrade--no-build-isolation-package"><code>--no-build-isolation-package</code></a> <i>no-build-isolation-package</i></dt><dd><p>특정 패키지의 소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 해당 패키지의 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
</dd><dt id="uv-tool-upgrade--no-build-package"><a href="#uv-tool-upgrade--no-build-package"><code>--no-build-package</code></a> <i>no-build-package</i></dt><dd><p>특정 패키지의 소스 배포판을 빌드하지 않습니다 [env: <code>UV_NO_BUILD_PACKAGE</code>=]</p>
<p>워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다.</p>
<p>패키지 이름은 환경과 구성의 목록에 추가됩니다. 그 목록과 명령줄에서 앞서 지정한 패키지 이름을 지우려면 <code>:none:</code>을 사용하세요.</p>
</dd><dt id="uv-tool-upgrade--no-cache"><a href="#uv-tool-upgrade--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-upgrade--no-config"><a href="#uv-tool-upgrade--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-upgrade--no-index"><a href="#uv-tool-upgrade--no-index"><code>--no-index</code></a></dt><dd><p>레지스트리 인덱스(예: PyPI)를 무시하고, 대신 직접 URL 의존성과 <code>--find-links</code>로 제공한 의존성에 의존합니다.</p>
</dd><dt id="uv-tool-upgrade--no-managed-python"><a href="#uv-tool-upgrade--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-tool-upgrade--no-progress"><a href="#uv-tool-upgrade--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-tool-upgrade--no-python-downloads"><a href="#uv-tool-upgrade--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-tool-upgrade--no-require-build-hashes"><a href="#uv-tool-upgrade--no-require-build-hashes"><code>--no-require-build-hashes</code></a></dt><dd><p>모든 빌드 의존성에 해시를 요구하지는 않습니다.</p>
</dd><dt id="uv-tool-upgrade--no-sources"><a href="#uv-tool-upgrade--no-sources"><code>--no-sources</code></a></dt><dd><p>의존성을 해석할 때 <code>tool.uv.sources</code> 테이블을 무시합니다. 워크스페이스, Git, URL 또는 로컬 경로 소스를 사용하는 대신 표준을 준수하는 게시 가능한 패키지 메타데이터를 기준으로 잠그는 데 사용합니다.</p>
<p><code>UV_NO_SOURCES</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-upgrade--no-sources-package"><a href="#uv-tool-upgrade--no-sources-package"><code>--no-sources-package</code></a> <i>no-sources-package</i></dt><dd><p>지정한 패키지에 대해 <code>tool.uv.sources</code> 테이블의 소스를 사용하지 않습니다 [env: <code>UV_NO_SOURCES_PACKAGE</code>=]</p>
</dd><dt id="uv-tool-upgrade--offline"><a href="#uv-tool-upgrade--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-tool-upgrade--prerelease"><a href="#uv-tool-upgrade--prerelease"><code>--prerelease</code></a> <i>prerelease</i></dt><dd><p>사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 안정 버전 후보를 선호하며, 활성 제약 조건을 충족하는 모든 안정 버전 후보가 거부된 뒤에만 사전 릴리스로 대체합니다(<code>if-necessary</code>).</p>
<p><code>UV_PRERELEASE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disallow</code>:  모든 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>allow</code>:  모든 사전 릴리스 버전을 허용합니다.</li>
<li><code>if-necessary</code>:  안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다.</li>
<li><code>explicit</code>:  명시적인 사전 릴리스 지정자가 있는 직접 관리하는(first-party) 패키지에 대해 안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다. 다른 모든 패키지에는 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>if-necessary-or-explicit</code>:  <code>if-necessary</code>의 사용 중단된 별칭입니다.</li>
</ul></dd><dt id="uv-tool-upgrade--prerelease-package"><a href="#uv-tool-upgrade--prerelease-package"><code>--prerelease-package</code></a> <i>prerelease-package</i></dt><dd><p>특정 패키지의 사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p><code>PACKAGE=MODE</code> 형식의 패키지와 모드 쌍을 받습니다. 여기서 <code>MODE</code>는 <code>--prerelease</code>가 받는 모든 값입니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-tool-upgrade--project"><a href="#uv-tool-upgrade--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-upgrade--python"><a href="#uv-tool-upgrade--python"><code>--python</code></a>, <code>-p</code> <i>python</i></dt><dd><p>도구를 업그레이드하고, 주어진 Python 인터프리터를 사용하여 환경을 구축하도록 지정합니다. 모든 도구에 적용하려면 <code>--all</code>과 함께 사용하세요.</p>
<p>Python 검색과 지원되는 요청 형식에 대한 자세한 내용은 <a href="#uv-python">uv python</a>을 참고하세요.</p>
<p><code>UV_PYTHON</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-upgrade--python-platform"><a href="#uv-tool-upgrade--python-platform"><code>--python-platform</code></a> <i>python-platform</i></dt><dd><p>요구 사항을 설치할 대상 플랫폼입니다.</p>
<p><code>x86_64-unknown-linux-gnu</code> 또는 <code>aarch64-apple-darwin</code>처럼 대상 플랫폼을 CPU, 공급업체, 운영 체제 이름으로 설명하는 문자열인 &quot;타깃 트리플(target triple)&quot;로 나타냅니다.</p>
<p>macOS(Darwin)를 대상으로 할 때 기본 최소 버전은 <code>13.0</code>입니다. 다른 최소 버전(예: <code>14.0</code>)을 지정하려면 <code>MACOSX_DEPLOYMENT_TARGET</code>을 사용하세요.</p>
<p>iOS를 대상으로 할 때 기본 최소 버전은 <code>13.0</code>입니다. 다른 최소 버전(예: <code>14.0</code>)을 지정하려면 <code>IPHONEOS_DEPLOYMENT_TARGET</code>을 사용하세요.</p>
<p>Android를 대상으로 할 때 기본 최소 Android API 수준은 <code>24</code>입니다. 다른 최소 버전(예: <code>26</code>)을 지정하려면 <code>ANDROID_API_LEVEL</code>을 사용하세요.</p>
<p>경고: 지정하면 uv는 <em>대상</em> 플랫폼과 호환되는 wheel을 선택하므로, 설치된 배포판이 <em>현재</em> 플랫폼과 호환되지 않을 수 있습니다. 반대로 소스에서 빌드한 배포판은 <em>현재</em> 플랫폼용으로 빌드되므로 <em>대상</em> 플랫폼과 호환되지 않을 수 있습니다. <code>--python-platform</code> 옵션은 고급 사용 사례를 위한 것입니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>windows</code>:  Windows의 기본 타깃인 <code>x86_64-pc-windows-msvc</code>의 별칭입니다.</li>
<li><code>linux</code>:  Linux의 기본 타깃인 <code>x86_64-unknown-linux-gnu</code>의 별칭입니다.</li>
<li><code>macos</code>:  macOS의 기본 타깃인 <code>aarch64-apple-darwin</code>의 별칭입니다.</li>
<li><code>x86_64-pc-windows-msvc</code>:  64비트 x86 Windows 타깃입니다.</li>
<li><code>aarch64-pc-windows-msvc</code>:  ARM64 Windows 타깃입니다.</li>
<li><code>i686-pc-windows-msvc</code>:  32비트 x86 Windows 타깃입니다.</li>
<li><code>x86_64-unknown-linux-gnu</code>:  x86 Linux 타깃입니다. <code>x86_64-manylinux_2_28</code>과 동일합니다.</li>
<li><code>aarch64-apple-darwin</code>:  Apple Silicon 기기에서 볼 수 있는 ARM 기반 macOS 타깃입니다.</li>
<li><code>x86_64-apple-darwin</code>:  x86 macOS 타깃입니다.</li>
<li><code>aarch64-unknown-linux-gnu</code>:  ARM64 Linux 타깃입니다. <code>aarch64-manylinux_2_28</code>과 동일합니다.</li>
<li><code>aarch64-unknown-linux-musl</code>:  ARM64 Linux 타깃입니다.</li>
<li><code>x86_64-unknown-linux-musl</code>:  <code>x86_64</code> Linux 타깃입니다.</li>
<li><code>riscv64-unknown-linux</code>:  RISCV64 Linux 타깃입니다.</li>
<li><code>x86_64-manylinux2014</code>:  <code>manylinux2014</code> 플랫폼용 <code>x86_64</code> 타깃입니다. <code>x86_64-manylinux_2_17</code>과 동일합니다.</li>
<li><code>x86_64-manylinux_2_17</code>:  <code>manylinux_2_17</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_28</code>:  <code>manylinux_2_28</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_31</code>:  <code>manylinux_2_31</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_32</code>:  <code>manylinux_2_32</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_33</code>:  <code>manylinux_2_33</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_34</code>:  <code>manylinux_2_34</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_35</code>:  <code>manylinux_2_35</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_36</code>:  <code>manylinux_2_36</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_37</code>:  <code>manylinux_2_37</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_38</code>:  <code>manylinux_2_38</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_39</code>:  <code>manylinux_2_39</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_40</code>:  <code>manylinux_2_40</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>aarch64-manylinux2014</code>:  <code>manylinux2014</code> 플랫폼용 ARM64 타깃입니다. <code>aarch64-manylinux_2_17</code>과 동일합니다.</li>
<li><code>aarch64-manylinux_2_17</code>:  <code>manylinux_2_17</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_28</code>:  <code>manylinux_2_28</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_31</code>:  <code>manylinux_2_31</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_32</code>:  <code>manylinux_2_32</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_33</code>:  <code>manylinux_2_33</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_34</code>:  <code>manylinux_2_34</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_35</code>:  <code>manylinux_2_35</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_36</code>:  <code>manylinux_2_36</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_37</code>:  <code>manylinux_2_37</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_38</code>:  <code>manylinux_2_38</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_39</code>:  <code>manylinux_2_39</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_40</code>:  <code>manylinux_2_40</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-linux-android</code>:  ARM64 Android 타깃입니다.</li>
<li><code>x86_64-linux-android</code>:  <code>x86_64</code> Android 타깃입니다.</li>
<li><code>wasm32-pyodide2024</code>:  Pyodide 2024 플랫폼을 사용하는 wasm32 타깃입니다. Python 3.12와 함께 사용하기 위한 것입니다. <a href="https://pyodide.org/en/stable/development/abi/312.html">https://pyodide.org/en/stable/development/abi/312.html</a>을 참고하세요.</li>
<li><code>wasm32-pyodide2025</code>:  Pyodide 2025 플랫폼을 사용하는 wasm32 타깃입니다. Python 3.13과 함께 사용하기 위한 것입니다. <a href="https://pyodide.org/en/stable/development/abi/313.html">https://pyodide.org/en/stable/development/abi/313.html</a>을 참고하세요.</li>
<li><code>wasm32-pyemscripten_2026_0</code>:  <code>pyemscripten_2026_0</code> 플랫폼을 사용하는 wasm32 타깃입니다. Python 3.14와 함께 사용하기 위한 것입니다. <a href="https://pyodide.org/en/stable/development/abi/314.html">https://pyodide.org/en/stable/development/abi/314.html</a>을 참고하세요.</li>
<li><code>arm64-apple-ios</code>:  iOS 기기용 ARM64 타깃입니다.</li>
<li><code>arm64-apple-ios-simulator</code>:  iOS 시뮬레이터용 ARM64 타깃입니다.</li>
<li><code>x86_64-apple-ios-simulator</code>:  iOS 시뮬레이터용 <code>x86_64</code> 타깃입니다.</li>
</ul></dd><dt id="uv-tool-upgrade--quiet"><a href="#uv-tool-upgrade--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-tool-upgrade--reinstall"><a href="#uv-tool-upgrade--reinstall"><code>--reinstall</code></a>, <code>--force-reinstall</code></dt><dd><p>이미 설치되어 있는지와 관계없이 모든 패키지를 다시 설치합니다. <code>--refresh</code>를 함께 적용합니다.</p>
</dd><dt id="uv-tool-upgrade--reinstall-package"><a href="#uv-tool-upgrade--reinstall-package"><code>--reinstall-package</code></a> <i>reinstall-package</i></dt><dd><p>이미 설치되어 있는지와 관계없이 특정 패키지를 다시 설치합니다. <code>--refresh-package</code>를 함께 적용합니다.</p>
</dd><dt id="uv-tool-upgrade--require-build-hashes"><a href="#uv-tool-upgrade--require-build-hashes"><code>--require-build-hashes</code></a></dt><dd><p>모든 빌드 의존성에 해시를 요구합니다.</p>
<p>해시는 <code>tool.uv.build-constraint-dependencies</code> 또는 <code>build-system.requires</code>의 URL 프래그먼트(예: <code>#sha256=...</code>)로 제공할 수 있습니다. 런타임 의존성에는 해시를 요구하지 않습니다.</p>
<p>이 옵션은 <code>--require-hashes</code>와 별개입니다. 그 옵션은 <code>uv pip</code> 설치에서는 런타임 요구 사항에 적용되고, <code>uv build</code>에서는 명령줄 빌드 제약 조건에 적용됩니다.</p>
<p>번들로 포함된 <code>uv_build</code> 백엔드는 uv 실행 파일의 일부이므로 uv가 이를 사용할 때는 해시가 필요하지 않습니다. 빌드 격리를 비활성화하면 빌드 의존성이 이미 설치되어 있어야 하며 그 해시는 확인하지 않습니다.</p>
</dd><dt id="uv-tool-upgrade--resolution"><a href="#uv-tool-upgrade--resolution"><code>--resolution</code></a> <i>resolution</i></dt><dd><p>주어진 패키지 요구 사항에 대해 호환되는 여러 버전 중에서 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 각 패키지의 호환되는 최신 버전을 사용합니다(<code>highest</code>).</p>
<p><code>UV_RESOLUTION</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>highest</code>:  각 패키지의 호환되는 가장 높은 버전으로 해석합니다.</li>
<li><code>lowest</code>:  각 패키지의 호환되는 가장 낮은 버전으로 해석합니다.</li>
<li><code>lowest-direct</code>:  직접 의존성은 호환되는 가장 낮은 버전으로, 전이 의존성은 호환되는 가장 높은 버전으로 해석합니다.</li>
</ul></dd><dt id="uv-tool-upgrade--system-certs"><a href="#uv-tool-upgrade--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-tool-upgrade--tls-ca-store"><a href="#uv-tool-upgrade--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-tool-upgrade--verbose"><a href="#uv-tool-upgrade--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

### uv tool list

설치된 도구를 나열합니다.

<h3 class="cli-reference">사용법</h3>

```
uv tool list [OPTIONS]
```

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-tool-list--allow-insecure-host"><a href="#uv-tool-list--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-list--cache-dir"><a href="#uv-tool-list--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-list--color"><a href="#uv-tool-list--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-tool-list--config-file"><a href="#uv-tool-list--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-list--directory"><a href="#uv-tool-list--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-list--exclude-newer"><a href="#uv-tool-list--exclude-newer"><code>--exclude-newer</code></a> <i>exclude-newer</i></dt><dd><p>후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p>날짜는 패키지 버전의 릴리스 날짜가 아니라 각 개별 배포 아티팩트의 업로드 시각(즉, 각 파일이 패키지 인덱스에 업로드된 시각)과 비교합니다.</p>
<p>RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)을 받습니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p><code>exclude-newer</code>를 비활성화하려면 <code>false</code>를 사용하세요.</p>
<p><code>UV_EXCLUDE_NEWER</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-list--exclude-newer-package"><a href="#uv-tool-list--exclude-newer-package"><code>--exclude-newer-package</code></a> <i>exclude-newer-package</i></dt><dd><p>특정 패키지에 대해 후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p><code>PACKAGE=DATE</code> 형식의 패키지와 날짜 쌍을 받습니다. 여기서 <code>DATE</code>는 RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)입니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-tool-list--help"><a href="#uv-tool-list--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-tool-list--managed-python"><a href="#uv-tool-list--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-tool-list--no-cache"><a href="#uv-tool-list--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-list--no-config"><a href="#uv-tool-list--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-list--no-managed-python"><a href="#uv-tool-list--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-tool-list--no-progress"><a href="#uv-tool-list--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-tool-list--offline"><a href="#uv-tool-list--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-tool-list--outdated"><a href="#uv-tool-list--outdated"><code>--outdated</code></a></dt><dd><p>오래된 도구를 나열합니다.</p>
<p>각 도구의 최신 버전이 설치된 버전과 함께 표시됩니다. 최신 상태인 도구는 출력에서 생략됩니다.</p>
</dd><dt id="uv-tool-list--project"><a href="#uv-tool-list--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-list--quiet"><a href="#uv-tool-list--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-tool-list--show-extras"><a href="#uv-tool-list--show-extras"><code>--show-extras</code></a></dt><dd><p>각 도구와 함께 설치된 extra 요구 사항을 표시할지 여부입니다.</p>
</dd><dt id="uv-tool-list--show-paths"><a href="#uv-tool-list--show-paths"><code>--show-paths</code></a></dt><dd><p>각 도구 환경과 설치된 실행 파일의 경로를 표시할지 여부입니다.</p>
</dd><dt id="uv-tool-list--show-python"><a href="#uv-tool-list--show-python"><code>--show-python</code></a></dt><dd><p>각 도구와 연결된 Python 버전을 표시할지 여부입니다.</p>
</dd><dt id="uv-tool-list--show-version-specifiers"><a href="#uv-tool-list--show-version-specifiers"><code>--show-version-specifiers</code></a></dt><dd><p>각 도구를 설치하는 데 사용한 버전 지정자를 표시할지 여부입니다.</p>
</dd><dt id="uv-tool-list--show-with"><a href="#uv-tool-list--show-with"><code>--show-with</code></a></dt><dd><p>각 도구와 함께 설치된 추가 요구 사항을 표시할지 여부입니다.</p>
</dd><dt id="uv-tool-list--system-certs"><a href="#uv-tool-list--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-tool-list--tls-ca-store"><a href="#uv-tool-list--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-tool-list--verbose"><a href="#uv-tool-list--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

### uv tool audit

설치된 도구와 그 의존성을 감사합니다.

감사에는 네트워크 접근이 필요하며 오프라인 모드에서는 수행할 수 없습니다.

<h3 class="cli-reference">사용법</h3>

```
uv tool audit [OPTIONS] <NAME>...
```

<h3 class="cli-reference">인수</h3>

<dl class="cli-reference"><dt id="uv-tool-audit--name"><a href="#uv-tool-audit--name"><code>NAME</code></a></dt><dd><p>감사할 설치된 도구의 이름입니다.</p>
</dd></dl>

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-tool-audit--all"><a href="#uv-tool-audit--all"><code>--all</code></a></dt><dd><p>설치된 모든 도구를 감사합니다.</p>
</dd><dt id="uv-tool-audit--allow-insecure-host"><a href="#uv-tool-audit--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-audit--cache-dir"><a href="#uv-tool-audit--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-audit--color"><a href="#uv-tool-audit--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-tool-audit--config-file"><a href="#uv-tool-audit--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-audit--directory"><a href="#uv-tool-audit--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-audit--help"><a href="#uv-tool-audit--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-tool-audit--ignore"><a href="#uv-tool-audit--ignore"><code>--ignore</code></a> <i>ignore</i></dt><dd><p>ID로 취약점을 무시합니다.</p>
<p>제공한 ID(별칭 포함) 중 하나라도 일치하는 취약점은 감사 결과에서 제외됩니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-tool-audit--ignore-until-fixed"><a href="#uv-tool-audit--ignore-until-fixed"><code>--ignore-until-fixed</code></a> <i>ignore-until-fixed</i></dt><dd><p>ID로 취약점을 무시하되, 사용할 수 있는 수정 버전이 없는 동안에만 무시합니다.</p>
<p>제공한 ID(별칭 포함) 중 하나라도 일치하는 취약점은 알려진 수정 버전이 없는 한 감사 결과에서 제외됩니다. 수정 버전이 나오면 그 취약점은 다시 보고됩니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-tool-audit--managed-python"><a href="#uv-tool-audit--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-tool-audit--no-cache"><a href="#uv-tool-audit--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-audit--no-config"><a href="#uv-tool-audit--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-audit--no-managed-python"><a href="#uv-tool-audit--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-tool-audit--no-progress"><a href="#uv-tool-audit--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-tool-audit--no-python-downloads"><a href="#uv-tool-audit--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-tool-audit--output-format"><a href="#uv-tool-audit--output-format"><code>--output-format</code></a> <i>output-format</i></dt><dd><p>출력 형식을 선택합니다.</p>
<p>[기본값: text]</p><p>가능한 값:</p>
<ul>
<li><code>text</code>:  결과를 사람이 읽을 수 있는 형식으로 표시합니다.</li>
<li><code>json</code>:  결과를 JSON 형식으로 표시합니다.</li>
<li><code>sarif</code>:  결과를 SARIF 형식으로 표시합니다.</li>
</ul></dd><dt id="uv-tool-audit--project"><a href="#uv-tool-audit--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-audit--quiet"><a href="#uv-tool-audit--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-tool-audit--service-format"><a href="#uv-tool-audit--service-format"><code>--service-format</code></a> <i>service-format</i></dt><dd><p>취약점 조회에 사용할 서비스 형식입니다.</p>
<p>각 서비스 형식에는 기본 URL이 있으며, <code>--service-url</code>로 변경할 수 있습니다. 기본값은 다음과 같습니다.</p>
<ul>
<li>OSV: <a href="https://api.osv.dev/">https://api.osv.dev/</a></li>
</ul>
<p>[기본값: osv]</p><p>가능한 값:</p>
<ul>
<li><code>osv</code></li>
</ul></dd><dt id="uv-tool-audit--service-url"><a href="#uv-tool-audit--service-url"><code>--service-url</code></a> <i>service-url</i></dt><dd><p>취약점 서비스 API 엔드포인트의 URL입니다.</p>
<p>지정하지 않으면 선택한 서비스의 기본 URL을 사용합니다.</p>
<p><code>--service-format</code>으로 다른 형식을 요청하지 않는 한 서비스는 OSV 프로토콜을 사용해야 합니다.</p>
</dd><dt id="uv-tool-audit--system-certs"><a href="#uv-tool-audit--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-tool-audit--tls-ca-store"><a href="#uv-tool-audit--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-tool-audit--verbose"><a href="#uv-tool-audit--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

### uv tool uninstall

도구를 제거합니다.

<h3 class="cli-reference">사용법</h3>

```
uv tool uninstall [OPTIONS] <NAME>...
```

<h3 class="cli-reference">인수</h3>

<dl class="cli-reference"><dt id="uv-tool-uninstall--name"><a href="#uv-tool-uninstall--name"><code>NAME</code></a></dt><dd><p>제거할 도구의 이름입니다.</p>
</dd></dl>

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-tool-uninstall--all"><a href="#uv-tool-uninstall--all"><code>--all</code></a></dt><dd><p>모든 도구를 제거합니다.</p>
</dd><dt id="uv-tool-uninstall--allow-insecure-host"><a href="#uv-tool-uninstall--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-uninstall--cache-dir"><a href="#uv-tool-uninstall--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-uninstall--color"><a href="#uv-tool-uninstall--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-tool-uninstall--config-file"><a href="#uv-tool-uninstall--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-uninstall--directory"><a href="#uv-tool-uninstall--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-uninstall--help"><a href="#uv-tool-uninstall--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-tool-uninstall--managed-python"><a href="#uv-tool-uninstall--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-tool-uninstall--no-cache"><a href="#uv-tool-uninstall--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-uninstall--no-config"><a href="#uv-tool-uninstall--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-uninstall--no-managed-python"><a href="#uv-tool-uninstall--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-tool-uninstall--no-progress"><a href="#uv-tool-uninstall--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-tool-uninstall--no-python-downloads"><a href="#uv-tool-uninstall--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-tool-uninstall--offline"><a href="#uv-tool-uninstall--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-tool-uninstall--project"><a href="#uv-tool-uninstall--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-uninstall--quiet"><a href="#uv-tool-uninstall--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-tool-uninstall--system-certs"><a href="#uv-tool-uninstall--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-tool-uninstall--tls-ca-store"><a href="#uv-tool-uninstall--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-tool-uninstall--verbose"><a href="#uv-tool-uninstall--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

### uv tool update-shell

도구 실행 파일 디렉터리가 `PATH`에 있도록 합니다.

도구 실행 파일 디렉터리가 `PATH`에 없으면 uv는 관련 셸 구성 파일에 추가하려고 시도합니다.

셸 구성 파일에 실행 파일 디렉터리를 경로에 추가하는 내용이 이미 있지만 그 디렉터리가 `PATH`에 없으면 uv는 오류와 함께 종료됩니다.

도구 실행 파일 디렉터리는 XDG 표준에 따라 결정되며 `uv tool dir --bin`으로 확인할 수 있습니다.

<h3 class="cli-reference">사용법</h3>

```
uv tool update-shell [OPTIONS]
```

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-tool-update-shell--allow-insecure-host"><a href="#uv-tool-update-shell--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-update-shell--cache-dir"><a href="#uv-tool-update-shell--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-update-shell--color"><a href="#uv-tool-update-shell--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-tool-update-shell--config-file"><a href="#uv-tool-update-shell--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-update-shell--directory"><a href="#uv-tool-update-shell--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-update-shell--help"><a href="#uv-tool-update-shell--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-tool-update-shell--managed-python"><a href="#uv-tool-update-shell--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-tool-update-shell--no-cache"><a href="#uv-tool-update-shell--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-update-shell--no-config"><a href="#uv-tool-update-shell--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-update-shell--no-managed-python"><a href="#uv-tool-update-shell--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-tool-update-shell--no-progress"><a href="#uv-tool-update-shell--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-tool-update-shell--no-python-downloads"><a href="#uv-tool-update-shell--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-tool-update-shell--offline"><a href="#uv-tool-update-shell--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-tool-update-shell--project"><a href="#uv-tool-update-shell--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-update-shell--quiet"><a href="#uv-tool-update-shell--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-tool-update-shell--system-certs"><a href="#uv-tool-update-shell--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-tool-update-shell--tls-ca-store"><a href="#uv-tool-update-shell--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-tool-update-shell--verbose"><a href="#uv-tool-update-shell--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

### uv tool dir

uv 도구 디렉터리의 경로를 표시합니다.

도구 디렉터리는 설치된 도구의 환경과 메타데이터를 저장하는 데 사용됩니다.

기본적으로 도구는 uv 데이터 디렉터리에 저장되며, Unix에서는 `$XDG_DATA_HOME/uv/tools` 또는 `$HOME/.local/share/uv/tools`, Windows에서는 `%APPDATA%\uv\data\tools`입니다.

도구 설치 디렉터리는 `$UV_TOOL_DIR`로 재정의할 수 있습니다.

대신 uv가 실행 파일을 설치하는 디렉터리를 보려면 `--bin` 플래그를 사용하세요.

<h3 class="cli-reference">사용법</h3>

```
uv tool dir [OPTIONS]
```

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-tool-dir--allow-insecure-host"><a href="#uv-tool-dir--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-dir--bin"><a href="#uv-tool-dir--bin"><code>--bin</code></a></dt><dd><p><code>uv tool</code>이 실행 파일을 설치할 디렉터리를 표시합니다.</p>
<p>기본적으로 <code>uv tool dir</code>는 링크된 실행 파일이 들어 있는 디렉터리가 아니라 도구의 Python 환경 자체가 설치되는 디렉터리를 표시합니다.</p>
<p>도구 실행 파일 디렉터리는 XDG 표준에 따라 결정되며, 다음 환경 변수에서 우선순위 순으로 도출됩니다.</p>
<ul>
<li><code>$UV_TOOL_BIN_DIR</code></li>
<li><code>$XDG_BIN_HOME</code></li>
<li><code>$XDG_DATA_HOME/../bin</code></li>
<li><code>$HOME/.local/bin</code></li>
</ul>
</dd><dt id="uv-tool-dir--cache-dir"><a href="#uv-tool-dir--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-dir--color"><a href="#uv-tool-dir--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-tool-dir--config-file"><a href="#uv-tool-dir--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-dir--directory"><a href="#uv-tool-dir--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-dir--help"><a href="#uv-tool-dir--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-tool-dir--managed-python"><a href="#uv-tool-dir--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-tool-dir--no-cache"><a href="#uv-tool-dir--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-dir--no-config"><a href="#uv-tool-dir--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-dir--no-managed-python"><a href="#uv-tool-dir--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-tool-dir--no-progress"><a href="#uv-tool-dir--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-tool-dir--no-python-downloads"><a href="#uv-tool-dir--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-tool-dir--offline"><a href="#uv-tool-dir--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-tool-dir--project"><a href="#uv-tool-dir--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-tool-dir--quiet"><a href="#uv-tool-dir--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-tool-dir--system-certs"><a href="#uv-tool-dir--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-tool-dir--tls-ca-store"><a href="#uv-tool-dir--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-tool-dir--verbose"><a href="#uv-tool-dir--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

## uv python

Python 버전과 설치본을 관리합니다.

일반적으로 uv는 먼저 활성화되어 있거나 현재 작업 디렉터리 또는 상위 디렉터리의 `.venv` 디렉터리에 있는 가상 환경에서 Python을 검색합니다. 가상 환경이 필요하지 않으면 uv는 이어서 Python 인터프리터를 검색합니다. Python 인터프리터는 `PATH` 환경 변수에서 Python 실행 파일을 검색하여 찾습니다.

Windows에서는 레지스트리에서도 Python 실행 파일을 검색합니다.

기본적으로 uv는 버전을 찾을 수 없으면 Python을 다운로드합니다. 이 동작은 `--no-python-downloads` 플래그나 `python-downloads` 설정으로 비활성화할 수 있습니다.

`--python` 옵션을 사용하면 다른 인터프리터를 요청할 수 있습니다.

다음 Python 버전 요청 형식을 지원합니다.

- `<version>` 예: `3`, `3.12`, `3.12.3`
- `<version-specifier>` 예: `>=3.12,<3.13`
- `<version><short-variant>` (예: `3.13t`, `3.12.0d`)
- `<version>+<variant>` (예: `3.13+freethreaded`, `3.12.0+debug`)
- `<implementation>` 예: `cpython` 또는 `cp`
- `<implementation>@<version>` 예: `cpython@3.12`
- `<implementation><version>` 예: `cpython3.12` 또는 `cp312`
- `<implementation><version-specifier>` 예: `cpython>=3.12,<3.13`
- `<implementation>-<version>-<os>-<arch>-<libc>` 예: `cpython-3.12.3-macos-aarch64-none`

또한 다음과 같이 특정 시스템 Python 인터프리터를 요청할 수 있는 경우가 많습니다.

- `<executable-path>` e.g. `/opt/homebrew/bin/python3`
- `<executable-name>` e.g. `mypython3`
- `<install-dir>` e.g. `/some/environment/`

`--python` 옵션을 사용하면 일반적인 검색 규칙이 적용되지만, 검색된 인터프리터가 요청과 호환되는지 확인합니다. 예를 들어 `pypy`를 요청하면 uv는 먼저 가상 환경에 PyPy 인터프리터가 있는지 확인한 다음, 경로에 있는 각 실행 파일이 PyPy 인터프리터인지 확인합니다.

uv는 CPython, PyPy, GraalPy 인터프리터의 검색을 지원합니다. 지원하지 않는 인터프리터는 검색 중에 건너뜁니다. 지원하지 않는 인터프리터 구현을 요청하면 uv는 오류와 함께 종료됩니다.

<h3 class="cli-reference">사용법</h3>

```
uv python [OPTIONS] <COMMAND>
```

<h3 class="cli-reference">명령</h3>

<dl class="cli-reference"><dt><a href="#uv-python-list"><code>uv python list</code></a></dt><dd><p>사용 가능한 Python 설치본을 나열합니다.</p></dd>
<dt><a href="#uv-python-install"><code>uv python install</code></a></dt><dd><p>Python 버전을 다운로드하고 설치합니다.</p></dd>
<dt><a href="#uv-python-upgrade"><code>uv python upgrade</code></a></dt><dd><p>설치된 Python 버전을 업그레이드합니다.</p></dd>
<dt><a href="#uv-python-find"><code>uv python find</code></a></dt><dd><p>Python 설치본을 검색합니다.</p></dd>
<dt><a href="#uv-python-pin"><code>uv python pin</code></a></dt><dd><p>특정 Python 버전으로 고정합니다.</p></dd>
<dt><a href="#uv-python-dir"><code>uv python dir</code></a></dt><dd><p>uv Python 설치 디렉터리를 표시합니다.</p></dd>
<dt><a href="#uv-python-uninstall"><code>uv python uninstall</code></a></dt><dd><p>Python 버전을 제거합니다.</p></dd>
<dt><a href="#uv-python-update-shell"><code>uv python update-shell</code></a></dt><dd><p>Python 실행 파일 디렉터리가 <code>PATH</code>에 있도록 합니다.</p></dd>
</dl>

### uv python list

사용 가능한 Python 설치본을 나열합니다.

기본적으로 설치된 Python 버전과, 지원되는 각 Python 메이저 버전에서 사용 가능한 최신 패치 버전의 다운로드를 표시합니다.

관리형 Python 버전만 보려면 `--managed-python`을 사용하세요.

관리형 Python 버전을 생략하려면 `--no-managed-python`을 사용하세요.

사용 가능한 모든 패치 버전을 보려면 `--all-versions`를 사용하세요.

사용 가능한 다운로드를 생략하려면 `--only-installed`를 사용하세요.

<h3 class="cli-reference">사용법</h3>

```
uv python list [OPTIONS] [REQUEST]
```

<h3 class="cli-reference">인수</h3>

<dl class="cli-reference"><dt id="uv-python-list--request"><a href="#uv-python-list--request"><code>REQUEST</code></a></dt><dd><p>필터링에 사용할 Python 요청입니다.</p>
<p>지원되는 요청 형식을 보려면 <a href="#uv-python">uv python</a>을 참고하세요.</p>
</dd></dl>

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-python-list--all-arches"><a href="#uv-python-list--all-arches"><code>--all-arches</code></a>, <code>--all_architectures</code></dt><dd><p>모든 아키텍처의 Python 다운로드를 나열합니다.</p>
<p>기본적으로 현재 아키텍처의 다운로드만 표시합니다.</p>
</dd><dt id="uv-python-list--all-platforms"><a href="#uv-python-list--all-platforms"><code>--all-platforms</code></a></dt><dd><p>모든 플랫폼의 Python 다운로드를 나열합니다.</p>
<p>기본적으로 현재 플랫폼의 다운로드만 표시합니다.</p>
</dd><dt id="uv-python-list--all-versions"><a href="#uv-python-list--all-versions"><code>--all-versions</code></a></dt><dd><p>이전 패치 버전을 포함한 모든 Python 버전을 나열합니다.</p>
<p>기본적으로 각 마이너 버전에 대해 최신 패치 버전만 표시합니다.</p>
</dd><dt id="uv-python-list--allow-insecure-host"><a href="#uv-python-list--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-list--cache-dir"><a href="#uv-python-list--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-list--color"><a href="#uv-python-list--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-python-list--config-file"><a href="#uv-python-list--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-list--directory"><a href="#uv-python-list--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-list--help"><a href="#uv-python-list--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-python-list--managed-python"><a href="#uv-python-list--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-python-list--no-cache"><a href="#uv-python-list--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-list--no-config"><a href="#uv-python-list--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-list--no-managed-python"><a href="#uv-python-list--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-python-list--no-progress"><a href="#uv-python-list--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-python-list--no-python-downloads"><a href="#uv-python-list--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-python-list--offline"><a href="#uv-python-list--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-python-list--only-downloads"><a href="#uv-python-list--only-downloads"><code>--only-downloads</code></a></dt><dd><p>사용 가능한 Python 다운로드만 표시합니다.</p>
<p>기본적으로 설치된 배포판과 현재 플랫폼에서 사용 가능한 다운로드를 표시합니다.</p>
</dd><dt id="uv-python-list--only-installed"><a href="#uv-python-list--only-installed"><code>--only-installed</code></a></dt><dd><p>설치된 Python 버전만 표시합니다.</p>
<p>기본적으로 설치된 배포판과 현재 플랫폼에서 사용 가능한 다운로드를 표시합니다.</p>
</dd><dt id="uv-python-list--output-format"><a href="#uv-python-list--output-format"><code>--output-format</code></a> <i>output-format</i></dt><dd><p>출력 형식을 선택합니다.</p>
<p>[기본값: text]</p><p>가능한 값:</p>
<ul>
<li><code>text</code>:  일반 텍스트(사람용)</li>
<li><code>json</code>:  JSON(컴퓨터용)</li>
</ul></dd><dt id="uv-python-list--project"><a href="#uv-python-list--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-list--python-downloads-json-url"><a href="#uv-python-list--python-downloads-json-url"><code>--python-downloads-json-url</code></a> <i>python-downloads-json-url</i></dt><dd><p>사용자 지정 Python 설치본의 JSON을 가리키는 URL입니다.</p>
</dd><dt id="uv-python-list--quiet"><a href="#uv-python-list--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-python-list--show-urls"><a href="#uv-python-list--show-urls"><code>--show-urls</code></a></dt><dd><p>사용 가능한 Python 다운로드의 URL을 표시합니다.</p>
<p>기본적으로 <code>&lt;download available&gt;</code>로 표시됩니다.</p>
</dd><dt id="uv-python-list--system-certs"><a href="#uv-python-list--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-python-list--tls-ca-store"><a href="#uv-python-list--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-python-list--verbose"><a href="#uv-python-list--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

### uv python install

Python 버전을 다운로드하고 설치합니다.

CPython과 PyPy를 지원합니다. CPython 배포판은 Astral의 `python-build-standalone` 프로젝트에서 다운로드합니다. PyPy 배포판은 `python.org`에서 다운로드합니다. 사용 가능한 Python 버전은 각 uv 릴리스에 번들로 포함됩니다. 새 Python 버전을 설치하려면 uv를 업그레이드해야 할 수 있습니다.

Python 버전은 uv Python 디렉터리에 설치되며, 이 디렉터리는 `uv python dir`로 확인할 수 있습니다.

기본적으로 Python 실행 파일은 `python3.13`처럼 마이너 버전 접미사가 붙은 형태로 경로에 있는 디렉터리에 추가됩니다. `python3`와 `python`을 설치하려면 `--default` 플래그를 사용하세요. 대상 디렉터리를 보려면 `uv python dir --bin`을 사용하세요.

여러 Python 버전을 요청할 수 있습니다.

지원되는 요청 형식을 보려면 `uv help python`을 참고하세요.

<h3 class="cli-reference">사용법</h3>

```
uv python install [OPTIONS] [TARGETS]...
```

<h3 class="cli-reference">인수</h3>

<dl class="cli-reference"><dt id="uv-python-install--targets"><a href="#uv-python-install--targets"><code>TARGETS</code></a></dt><dd><p>설치할 Python 버전입니다.</p>
<p>지정하지 않으면 요청할 Python 버전을 <code>UV_PYTHON</code> 환경 변수에서 읽고, 그다음 <code>.python-versions</code> 또는 <code>.python-version</code> 파일에서 읽습니다. 이들이 모두 없으면 uv는 자신이 설치한 Python 버전이 있는지 확인합니다. 없으면 최신 안정 버전의 Python을 설치합니다.</p>
<p>지원되는 요청 형식을 보려면 <a href="#uv-python">uv python</a>을 참고하세요.</p>
</dd></dl>

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-python-install--allow-insecure-host"><a href="#uv-python-install--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-install--cache-dir"><a href="#uv-python-install--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-install--color"><a href="#uv-python-install--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-python-install--compile-bytecode"><a href="#uv-python-install--compile-bytecode"><code>--compile-bytecode</code></a>, <code>--compile</code></dt><dd><p>설치 후 Python의 표준 라이브러리를 바이트코드로 컴파일합니다.</p>
<p>기본적으로 uv는 Python(<code>.py</code>) 파일을 바이트코드(<code>__pycache__/*.pyc</code>)로 컴파일하지 않으며, 대신 모듈을 처음 임포트할 때 지연 방식으로 컴파일이 수행됩니다. CLI 애플리케이션이나 Docker 컨테이너처럼 시작 시간이 중요한 사용 사례에서는 이 옵션을 활성화하여 설치 시간이 길어지고 디스크 공간을 조금 더 쓰는 대신 시작 시간을 줄일 수 있습니다.</p>
<p>활성화하면 uv는 해당 Python 버전의 <code>stdlib</code> 디렉터리를 처리합니다. 컴파일 오류는 무시합니다.</p>
<p><code>UV_COMPILE_BYTECODE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-install--config-file"><a href="#uv-python-install--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-install--default"><a href="#uv-python-install--default"><code>--default</code></a></dt><dd><p>기본 Python 버전으로 사용합니다.</p>
<p>기본적으로 <code>python{major}.{minor}</code> 실행 파일(예: <code>python3.10</code>)만 설치됩니다. <code>--default</code> 플래그를 사용하면 <code>python{major}</code>(예: <code>python3</code>)와 <code>python</code> 실행 파일도 설치됩니다.</p>
<p>대체 Python 변형에는 여전히 해당 태그가 포함됩니다. 예를 들어 <code>--default</code>로 3.13+freethreaded를 설치하면 <code>python3</code>와 <code>python</code> 대신 <code>python3t</code>와 <code>pythont</code>가 포함됩니다.</p>
<p>여러 Python 버전을 요청하면 uv는 오류와 함께 종료됩니다.</p>
</dd><dt id="uv-python-install--directory"><a href="#uv-python-install--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-install--force"><a href="#uv-python-install--force"><code>--force</code></a>, <code>-f</code></dt><dd><p>설치 중에 기존 Python 실행 파일을 교체합니다.</p>
<p>기본적으로 uv는 자신이 관리하지 않는 실행 파일의 교체를 거부합니다.</p>
<p><code>--reinstall</code>을 함께 적용합니다.</p>
</dd><dt id="uv-python-install--graalpy-mirror"><a href="#uv-python-install--graalpy-mirror"><code>--graalpy-mirror</code></a> <i>graalpy-mirror</i></dt><dd><p>GraalPy 설치본을 다운로드할 소스로 사용할 URL을 설정합니다.</p>
<p>제공한 URL은 <code>https://github.com/oracle/graalpython/releases/download</code>를 대체합니다. 예: <code>https://github.com/oracle/graalpython/releases/download/graal-24.2.2/graalpy-24.2.2-macos-aarch64.tar.gz</code>.</p>
<p><code>file://</code> URL 스킴을 사용하면 로컬 디렉터리에서 배포판을 읽을 수 있습니다.</p>
</dd><dt id="uv-python-install--help"><a href="#uv-python-install--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-python-install--install-dir"><a href="#uv-python-install--install-dir"><code>--install-dir</code></a>, <code>-i</code> <i>install-dir</i></dt><dd><p>Python 설치본을 저장할 디렉터리입니다.</p>
<p>지정하면 이후 작업에서 uv가 Python 설치본을 검색할 수 있도록 <code>UV_PYTHON_INSTALL_DIR</code>를 설정해야 합니다.</p>
<p>현재 Python 설치 디렉터리를 보려면 <code>uv python dir</code>를 참고하세요. 기본값은 <code>~/.local/share/uv/python</code>입니다.</p>
<p><code>UV_PYTHON_INSTALL_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-install--managed-python"><a href="#uv-python-install--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-python-install--mirror"><a href="#uv-python-install--mirror"><code>--mirror</code></a> <i>mirror</i></dt><dd><p>Python 설치본을 다운로드할 소스로 사용할 URL을 설정합니다.</p>
<p>제공한 URL은 <code>https://github.com/astral-sh/python-build-standalone/releases/download</code>를 대체합니다. 예: <code>https://github.com/astral-sh/python-build-standalone/releases/download/20240713/cpython-3.12.4%2B20240713-aarch64-apple-darwin-install_only.tar.gz</code>.</p>
<p><code>file://</code> URL 스킴을 사용하면 로컬 디렉터리에서 배포판을 읽을 수 있습니다.</p>
</dd><dt id="uv-python-install--no-bin"><a href="#uv-python-install--no-bin"><code>--no-bin</code></a></dt><dd><p>Python 실행 파일을 <code>bin</code> 디렉터리에 설치하지 않습니다.</p>
<p><code>UV_PYTHON_INSTALL_BIN=0</code>으로도 설정할 수 있습니다.</p>
</dd><dt id="uv-python-install--no-cache"><a href="#uv-python-install--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-install--no-config"><a href="#uv-python-install--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-install--no-managed-python"><a href="#uv-python-install--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-python-install--no-progress"><a href="#uv-python-install--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-python-install--no-python-downloads"><a href="#uv-python-install--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-python-install--no-registry"><a href="#uv-python-install--no-registry"><code>--no-registry</code></a></dt><dd><p>Python 설치본을 Windows 레지스트리에 등록하지 않습니다.</p>
<p><code>UV_PYTHON_INSTALL_REGISTRY=0</code>으로도 설정할 수 있습니다.</p>
</dd><dt id="uv-python-install--offline"><a href="#uv-python-install--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-python-install--project"><a href="#uv-python-install--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-install--pyodide-mirror"><a href="#uv-python-install--pyodide-mirror"><code>--pyodide-mirror</code></a> <i>pyodide-mirror</i></dt><dd><p>Pyodide 설치본을 다운로드할 소스로 사용할 URL을 설정합니다.</p>
<p>제공한 URL은 <code>https://github.com/pyodide/pyodide/releases/download</code>를 대체합니다. 예: <code>https://github.com/pyodide/pyodide/releases/download/0.29.5/xbuildenv-0.29.5.tar.gz</code>.</p>
<p><code>file://</code> URL 스킴을 사용하면 로컬 디렉터리에서 배포판을 읽을 수 있습니다.</p>
</dd><dt id="uv-python-install--pypy-mirror"><a href="#uv-python-install--pypy-mirror"><code>--pypy-mirror</code></a> <i>pypy-mirror</i></dt><dd><p>PyPy 설치본을 다운로드할 소스로 사용할 URL을 설정합니다.</p>
<p>제공한 URL은 <code>https://downloads.python.org/pypy</code>를 대체합니다. 예: <code>https://downloads.python.org/pypy/pypy3.8-v7.3.7-osx64.tar.bz2</code>.</p>
<p><code>file://</code> URL 스킴을 사용하면 로컬 디렉터리에서 배포판을 읽을 수 있습니다.</p>
</dd><dt id="uv-python-install--python-downloads-json-url"><a href="#uv-python-install--python-downloads-json-url"><code>--python-downloads-json-url</code></a> <i>python-downloads-json-url</i></dt><dd><p>사용자 지정 Python 설치본의 JSON을 가리키는 URL입니다.</p>
</dd><dt id="uv-python-install--quiet"><a href="#uv-python-install--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-python-install--reinstall"><a href="#uv-python-install--reinstall"><code>--reinstall</code></a>, <code>-r</code></dt><dd><p>요청한 Python 버전이 이미 설치되어 있으면 다시 설치합니다.</p>
<p>마이너 버전을 요청하면 일치하는 설치된 패치 버전을 모두 다시 설치합니다.</p>
<p>기본적으로 버전이 이미 설치되어 있으면 uv는 성공적으로 종료됩니다.</p>
</dd><dt id="uv-python-install--system-certs"><a href="#uv-python-install--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-python-install--tls-ca-store"><a href="#uv-python-install--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-python-install--upgrade"><a href="#uv-python-install--upgrade"><code>--upgrade</code></a>, <code>-U</code></dt><dd><p>기존 Python 설치본을 최신 패치 버전으로 업그레이드합니다.</p>
<p>기본적으로 uv는 이미 설치된 Python 버전을 새 패치 릴리스로 업그레이드하지 않습니다. <code>--upgrade</code>를 사용하면 uv는 지정한 마이너 버전의 사용 가능한 최신 패치 버전으로 업그레이드합니다.</p>
<p>요청한 버전이 아직 설치되어 있지 않으면 uv가 설치합니다.</p>
<p>이 옵션은 <code>3.12</code>와 같은 마이너 버전 요청에만 지원됩니다. <code>3.12.2</code>와 같은 패치 버전을 요청하면 uv는 오류와 함께 종료됩니다.</p>
</dd><dt id="uv-python-install--verbose"><a href="#uv-python-install--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

### uv python upgrade

설치된 Python 버전을 업그레이드합니다.

버전을 지원되는 최신 패치 릴리스로 업그레이드합니다.

업그레이드할 대상 Python 마이너 버전을 지정할 수 있습니다(예: `3.13`). 여러 버전을 지정하여 둘 이상의 업그레이드를 수행할 수 있습니다.

대상 버전을 지정하지 않으면 uv는 모든 관리형 CPython 버전을 업그레이드합니다.

업그레이드 중에 uv는 오래된 패치 버전을 제거하지 않습니다.

업그레이드를 수행하면 uv가 만든 가상 환경은 자동으로 새 버전을 사용합니다. 그러나 업그레이드 기능이 추가되기 전에 만들어진 가상 환경은 계속 이전 Python 버전을 사용합니다. 업그레이드를 사용하려면 환경을 다시 만들어야 합니다.

PyPy 같은 대체 구현의 업그레이드는 아직 지원하지 않습니다.

<h3 class="cli-reference">사용법</h3>

```
uv python upgrade [OPTIONS] [TARGETS]...
```

<h3 class="cli-reference">인수</h3>

<dl class="cli-reference"><dt id="uv-python-upgrade--targets"><a href="#uv-python-upgrade--targets"><code>TARGETS</code></a></dt><dd><p>업그레이드할 Python 마이너 버전입니다.</p>
<p>대상 버전을 지정하지 않으면 uv는 모든 관리형 CPython 버전을 업그레이드합니다.</p>
</dd></dl>

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-python-upgrade--allow-insecure-host"><a href="#uv-python-upgrade--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-upgrade--cache-dir"><a href="#uv-python-upgrade--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-upgrade--color"><a href="#uv-python-upgrade--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-python-upgrade--compile-bytecode"><a href="#uv-python-upgrade--compile-bytecode"><code>--compile-bytecode</code></a>, <code>--compile</code></dt><dd><p>설치 후 Python의 표준 라이브러리를 바이트코드로 컴파일합니다.</p>
<p>기본적으로 uv는 Python(<code>.py</code>) 파일을 바이트코드(<code>__pycache__/*.pyc</code>)로 컴파일하지 않으며, 대신 모듈을 처음 임포트할 때 지연 방식으로 컴파일이 수행됩니다. CLI 애플리케이션이나 Docker 컨테이너처럼 시작 시간이 중요한 사용 사례에서는 이 옵션을 활성화하여 설치 시간이 길어지고 디스크 공간을 조금 더 쓰는 대신 시작 시간을 줄일 수 있습니다.</p>
<p>활성화하면 uv는 해당 Python 버전의 <code>stdlib</code> 디렉터리를 처리합니다. 컴파일 오류는 무시합니다.</p>
<p><code>UV_COMPILE_BYTECODE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-upgrade--config-file"><a href="#uv-python-upgrade--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-upgrade--directory"><a href="#uv-python-upgrade--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-upgrade--graalpy-mirror"><a href="#uv-python-upgrade--graalpy-mirror"><code>--graalpy-mirror</code></a> <i>graalpy-mirror</i></dt><dd><p>GraalPy 설치본을 다운로드할 소스로 사용할 URL을 설정합니다.</p>
<p>제공한 URL은 <code>https://github.com/oracle/graalpython/releases/download</code>를 대체합니다. 예: <code>https://github.com/oracle/graalpython/releases/download/graal-24.2.2/graalpy-24.2.2-macos-aarch64.tar.gz</code>.</p>
<p><code>file://</code> URL 스킴을 사용하면 로컬 디렉터리에서 배포판을 읽을 수 있습니다.</p>
</dd><dt id="uv-python-upgrade--help"><a href="#uv-python-upgrade--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-python-upgrade--install-dir"><a href="#uv-python-upgrade--install-dir"><code>--install-dir</code></a>, <code>-i</code> <i>install-dir</i></dt><dd><p>Python 설치본이 저장되는 디렉터리입니다.</p>
<p>지정하면 이후 작업에서 uv가 Python 설치본을 검색할 수 있도록 <code>UV_PYTHON_INSTALL_DIR</code>를 설정해야 합니다.</p>
<p>현재 Python 설치 디렉터리를 보려면 <code>uv python dir</code>를 참고하세요. 기본값은 <code>~/.local/share/uv/python</code>입니다.</p>
<p><code>UV_PYTHON_INSTALL_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-upgrade--managed-python"><a href="#uv-python-upgrade--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-python-upgrade--mirror"><a href="#uv-python-upgrade--mirror"><code>--mirror</code></a> <i>mirror</i></dt><dd><p>Python 설치본을 다운로드할 소스로 사용할 URL을 설정합니다.</p>
<p>제공한 URL은 <code>https://github.com/astral-sh/python-build-standalone/releases/download</code>를 대체합니다. 예: <code>https://github.com/astral-sh/python-build-standalone/releases/download/20240713/cpython-3.12.4%2B20240713-aarch64-apple-darwin-install_only.tar.gz</code>.</p>
<p><code>file://</code> URL 스킴을 사용하면 로컬 디렉터리에서 배포판을 읽을 수 있습니다.</p>
</dd><dt id="uv-python-upgrade--no-cache"><a href="#uv-python-upgrade--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-upgrade--no-config"><a href="#uv-python-upgrade--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-upgrade--no-managed-python"><a href="#uv-python-upgrade--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-python-upgrade--no-progress"><a href="#uv-python-upgrade--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-python-upgrade--no-python-downloads"><a href="#uv-python-upgrade--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-python-upgrade--offline"><a href="#uv-python-upgrade--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-python-upgrade--project"><a href="#uv-python-upgrade--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-upgrade--pyodide-mirror"><a href="#uv-python-upgrade--pyodide-mirror"><code>--pyodide-mirror</code></a> <i>pyodide-mirror</i></dt><dd><p>Pyodide 설치본을 다운로드할 소스로 사용할 URL을 설정합니다.</p>
<p>제공한 URL은 <code>https://github.com/pyodide/pyodide/releases/download</code>를 대체합니다. 예: <code>https://github.com/pyodide/pyodide/releases/download/0.29.5/xbuildenv-0.29.5.tar.gz</code>.</p>
<p><code>file://</code> URL 스킴을 사용하면 로컬 디렉터리에서 배포판을 읽을 수 있습니다.</p>
</dd><dt id="uv-python-upgrade--pypy-mirror"><a href="#uv-python-upgrade--pypy-mirror"><code>--pypy-mirror</code></a> <i>pypy-mirror</i></dt><dd><p>PyPy 설치본을 다운로드할 소스로 사용할 URL을 설정합니다.</p>
<p>제공한 URL은 <code>https://downloads.python.org/pypy</code>를 대체합니다. 예: <code>https://downloads.python.org/pypy/pypy3.8-v7.3.7-osx64.tar.bz2</code>.</p>
<p><code>file://</code> URL 스킴을 사용하면 로컬 디렉터리에서 배포판을 읽을 수 있습니다.</p>
</dd><dt id="uv-python-upgrade--python-downloads-json-url"><a href="#uv-python-upgrade--python-downloads-json-url"><code>--python-downloads-json-url</code></a> <i>python-downloads-json-url</i></dt><dd><p>사용자 지정 Python 설치본의 JSON을 가리키는 URL입니다.</p>
</dd><dt id="uv-python-upgrade--quiet"><a href="#uv-python-upgrade--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-python-upgrade--reinstall"><a href="#uv-python-upgrade--reinstall"><code>--reinstall</code></a>, <code>-r</code></dt><dd><p>최신 Python 패치가 이미 설치되어 있으면 다시 설치합니다.</p>
<p>기본적으로 최신 패치가 이미 설치되어 있으면 uv는 성공적으로 종료됩니다.</p>
</dd><dt id="uv-python-upgrade--system-certs"><a href="#uv-python-upgrade--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-python-upgrade--tls-ca-store"><a href="#uv-python-upgrade--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-python-upgrade--verbose"><a href="#uv-python-upgrade--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

### uv python find

Python 설치본을 검색합니다.

Python 실행 파일의 경로를 표시합니다.

지원되는 요청 형식과 검색 동작에 대한 자세한 내용을 보려면 `uv help python`을 참고하세요.

<h3 class="cli-reference">사용법</h3>

```
uv python find [OPTIONS] [REQUEST]
```

<h3 class="cli-reference">인수</h3>

<dl class="cli-reference"><dt id="uv-python-find--request"><a href="#uv-python-find--request"><code>REQUEST</code></a></dt><dd><p>Python 요청입니다.</p>
<p>지원되는 요청 형식을 보려면 <a href="#uv-python">uv python</a>을 참고하세요.</p>
</dd></dl>

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-python-find--allow-insecure-host"><a href="#uv-python-find--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-find--cache-dir"><a href="#uv-python-find--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-find--color"><a href="#uv-python-find--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-python-find--config-file"><a href="#uv-python-find--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-find--directory"><a href="#uv-python-find--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-find--help"><a href="#uv-python-find--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-python-find--managed-python"><a href="#uv-python-find--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-python-find--no-cache"><a href="#uv-python-find--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-find--no-config"><a href="#uv-python-find--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-find--no-managed-python"><a href="#uv-python-find--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-python-find--no-progress"><a href="#uv-python-find--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-python-find--no-project"><a href="#uv-python-find--no-project"><code>--no-project</code></a>, <code>--no_workspace</code></dt><dd><p>프로젝트나 워크스페이스를 검색하지 않습니다.</p>
<p>그렇지 않고 요청을 지정하지 않으면 현재 디렉터리나 상위 디렉터리에 있는 프로젝트의 Python 요구 사항을 사용합니다.</p>
<p><code>UV_NO_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-find--no-python-downloads"><a href="#uv-python-find--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-python-find--offline"><a href="#uv-python-find--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-python-find--project"><a href="#uv-python-find--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-find--python-downloads-json-url"><a href="#uv-python-find--python-downloads-json-url"><code>--python-downloads-json-url</code></a> <i>python-downloads-json-url</i></dt><dd><p>사용자 지정 Python 설치본의 JSON을 가리키는 URL입니다.</p>
</dd><dt id="uv-python-find--quiet"><a href="#uv-python-find--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-python-find--resolve-links"><a href="#uv-python-find--resolve-links"><code>--resolve-links</code></a></dt><dd><p>출력 경로의 심볼릭 링크를 해석합니다.</p>
<p>활성화하면 모든 심볼릭 링크를 해석하여 출력 경로를 정규화합니다.</p>
</dd><dt id="uv-python-find--script"><a href="#uv-python-find--script"><code>--script</code></a> <i>script</i></dt><dd><p>현재 프로젝트가 아니라 Python 스크립트의 환경을 찾습니다.</p>
</dd><dt id="uv-python-find--show-version"><a href="#uv-python-find--show-version"><code>--show-version</code></a></dt><dd><p>인터프리터의 경로 대신 사용될 Python 버전을 표시합니다.</p>
</dd><dt id="uv-python-find--system"><a href="#uv-python-find--system"><code>--system</code></a></dt><dd><p>시스템 Python 인터프리터만 찾습니다 [env: UV_PIP_SYSTEM_PYTHON=]</p>
<p>기본적으로 uv는 활성 가상 환경이나 현재 작업 디렉터리 또는 상위 디렉터리의 가상 환경에 있는 것을 포함하여, 사용할 첫 번째 Python 인터프리터를 보고합니다.</p>
<p><code>--system</code> 옵션은 가상 환경의 Python 인터프리터를 건너뛰고 검색을 시스템 경로로 제한하도록 uv에 지시합니다.</p>
</dd><dt id="uv-python-find--system-certs"><a href="#uv-python-find--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-python-find--tls-ca-store"><a href="#uv-python-find--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-python-find--verbose"><a href="#uv-python-find--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

### uv python pin

특정 Python 버전으로 고정합니다.

고정한 Python 버전을 `.python-version` 파일에 씁니다. 다른 uv 명령은 이 파일을 사용하여 필요한 Python 버전을 결정합니다.

버전을 지정하지 않으면 uv는 기존 `.python-version` 파일을 찾아 현재 고정된 버전을 표시합니다. `.python-version` 파일을 찾을 수 없으면 uv는 오류와 함께 종료됩니다.

지원되는 요청 형식을 보려면 `uv help python`을 참고하세요.

<h3 class="cli-reference">사용법</h3>

```
uv python pin [OPTIONS] [REQUEST]
```

<h3 class="cli-reference">인수</h3>

<dl class="cli-reference"><dt id="uv-python-pin--request"><a href="#uv-python-pin--request"><code>REQUEST</code></a></dt><dd><p>Python 버전 요청입니다.</p>
<p>uv는 <code>.python-version</code> 파일을 읽는 다른 도구(즉, <code>pyenv</code>)보다 더 많은 형식을 지원합니다. 그러한 도구와의 호환성이 필요하면 <code>cpython@3.10</code>과 같은 복잡한 요청 대신 버전 번호만 사용하세요.</p>
<p>요청을 지정하지 않으면 현재 고정된 버전을 표시합니다.</p>
<p>지원되는 요청 형식을 보려면 <a href="#uv-python">uv python</a>을 참고하세요.</p>
</dd></dl>

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-python-pin--allow-insecure-host"><a href="#uv-python-pin--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-pin--cache-dir"><a href="#uv-python-pin--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-pin--color"><a href="#uv-python-pin--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-python-pin--config-file"><a href="#uv-python-pin--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-pin--directory"><a href="#uv-python-pin--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-pin--global"><a href="#uv-python-pin--global"><code>--global</code></a></dt><dd><p>전역 Python 버전 고정을 업데이트합니다.</p>
<p>고정한 Python 버전을 uv 사용자 구성 디렉터리의 <code>.python-version</code> 파일에 씁니다. 이 디렉터리는 Linux/macOS에서는 <code>XDG_CONFIG_HOME/uv</code>, Windows에서는 <code>%APPDATA%/uv</code>입니다.</p>
<p>작업 디렉터리나 그 상위 디렉터리에서 로컬 Python 버전 고정을 찾을 수 없으면 이 버전을 대신 사용합니다.</p>
</dd><dt id="uv-python-pin--help"><a href="#uv-python-pin--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-python-pin--managed-python"><a href="#uv-python-pin--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-python-pin--no-cache"><a href="#uv-python-pin--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-pin--no-config"><a href="#uv-python-pin--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-pin--no-managed-python"><a href="#uv-python-pin--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-python-pin--no-progress"><a href="#uv-python-pin--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-python-pin--no-project"><a href="#uv-python-pin--no-project"><code>--no-project</code></a>, <code>--no-workspace</code></dt><dd><p>Python 고정이 프로젝트나 워크스페이스와 호환되는지 검증하지 않습니다.</p>
<p>기본적으로 현재 디렉터리나 상위 디렉터리에서 프로젝트나 워크스페이스를 검색합니다. 워크스페이스를 찾으면 Python 고정이 워크스페이스의 <code>requires-python</code> 제약 조건에 맞는지 검증합니다.</p>
<p><code>UV_NO_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-pin--no-python-downloads"><a href="#uv-python-pin--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-python-pin--offline"><a href="#uv-python-pin--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-python-pin--project"><a href="#uv-python-pin--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-pin--python-downloads-json-url"><a href="#uv-python-pin--python-downloads-json-url"><code>--python-downloads-json-url</code></a> <i>python-downloads-json-url</i></dt><dd><p>사용자 지정 Python 설치본의 JSON을 가리키는 URL입니다.</p>
</dd><dt id="uv-python-pin--quiet"><a href="#uv-python-pin--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-python-pin--resolved"><a href="#uv-python-pin--resolved"><code>--resolved</code></a></dt><dd><p>요청 대신 해석된 Python 인터프리터 경로를 씁니다.</p>
<p>정확히 같은 인터프리터가 사용되도록 보장합니다.</p>
<p><code>.python-version</code> 파일을 버전 관리에 커밋하는 경우 이 옵션을 사용하는 것은 보통 안전하지 않습니다.</p>
</dd><dt id="uv-python-pin--rm"><a href="#uv-python-pin--rm"><code>--rm</code></a></dt><dd><p>Python 버전 고정을 제거합니다.</p>
</dd><dt id="uv-python-pin--system-certs"><a href="#uv-python-pin--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-python-pin--tls-ca-store"><a href="#uv-python-pin--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-python-pin--verbose"><a href="#uv-python-pin--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

### uv python dir

uv Python 설치 디렉터리를 표시합니다.

기본적으로 Python 설치본은 uv 데이터 디렉터리에 저장되며, Unix에서는 `$XDG_DATA_HOME/uv/python` 또는 `$HOME/.local/share/uv/python`, Windows에서는 `%APPDATA%\uv\data\python`입니다.

Python 설치 디렉터리는 `$UV_PYTHON_INSTALL_DIR`로 재정의할 수 있습니다.

대신 uv가 Python 실행 파일을 설치하는 디렉터리를 보려면 `--bin` 플래그를 사용하세요. Python 실행 파일 디렉터리는 `$UV_PYTHON_BIN_DIR`로 재정의할 수 있습니다.

<h3 class="cli-reference">사용법</h3>

```
uv python dir [OPTIONS]
```

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-python-dir--allow-insecure-host"><a href="#uv-python-dir--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-dir--bin"><a href="#uv-python-dir--bin"><code>--bin</code></a></dt><dd><p><code>uv python</code>이 Python 실행 파일을 설치할 디렉터리를 표시합니다.</p>
<p>Python 실행 파일 디렉터리는 XDG 표준에 따라 결정되며, 다음 환경 변수에서 우선순위 순으로 도출됩니다.</p>
<ul>
<li><code>$UV_PYTHON_BIN_DIR</code></li>
<li><code>$XDG_BIN_HOME</code></li>
<li><code>$XDG_DATA_HOME/../bin</code></li>
<li><code>$HOME/.local/bin</code></li>
</ul>
</dd><dt id="uv-python-dir--cache-dir"><a href="#uv-python-dir--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-dir--color"><a href="#uv-python-dir--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-python-dir--config-file"><a href="#uv-python-dir--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-dir--directory"><a href="#uv-python-dir--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-dir--help"><a href="#uv-python-dir--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-python-dir--managed-python"><a href="#uv-python-dir--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-python-dir--no-cache"><a href="#uv-python-dir--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-dir--no-config"><a href="#uv-python-dir--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-dir--no-managed-python"><a href="#uv-python-dir--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-python-dir--no-progress"><a href="#uv-python-dir--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-python-dir--no-python-downloads"><a href="#uv-python-dir--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-python-dir--offline"><a href="#uv-python-dir--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-python-dir--project"><a href="#uv-python-dir--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-dir--quiet"><a href="#uv-python-dir--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-python-dir--system-certs"><a href="#uv-python-dir--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-python-dir--tls-ca-store"><a href="#uv-python-dir--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-python-dir--verbose"><a href="#uv-python-dir--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

### uv python uninstall

Python 버전을 제거합니다.

<h3 class="cli-reference">사용법</h3>

```
uv python uninstall [OPTIONS] <TARGETS>...
```

<h3 class="cli-reference">인수</h3>

<dl class="cli-reference"><dt id="uv-python-uninstall--targets"><a href="#uv-python-uninstall--targets"><code>TARGETS</code></a></dt><dd><p>제거할 Python 버전입니다.</p>
<p>지원되는 요청 형식을 보려면 <a href="#uv-python">uv python</a>을 참고하세요.</p>
</dd></dl>

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-python-uninstall--all"><a href="#uv-python-uninstall--all"><code>--all</code></a></dt><dd><p>모든 관리형 Python 버전을 제거합니다.</p>
</dd><dt id="uv-python-uninstall--allow-insecure-host"><a href="#uv-python-uninstall--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-uninstall--cache-dir"><a href="#uv-python-uninstall--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-uninstall--color"><a href="#uv-python-uninstall--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-python-uninstall--config-file"><a href="#uv-python-uninstall--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-uninstall--directory"><a href="#uv-python-uninstall--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-uninstall--help"><a href="#uv-python-uninstall--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-python-uninstall--install-dir"><a href="#uv-python-uninstall--install-dir"><code>--install-dir</code></a>, <code>-i</code> <i>install-dir</i></dt><dd><p>Python이 설치된 디렉터리입니다.</p>
<p><code>UV_PYTHON_INSTALL_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-uninstall--managed-python"><a href="#uv-python-uninstall--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-python-uninstall--no-cache"><a href="#uv-python-uninstall--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-uninstall--no-config"><a href="#uv-python-uninstall--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-uninstall--no-managed-python"><a href="#uv-python-uninstall--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-python-uninstall--no-progress"><a href="#uv-python-uninstall--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-python-uninstall--no-python-downloads"><a href="#uv-python-uninstall--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-python-uninstall--offline"><a href="#uv-python-uninstall--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-python-uninstall--project"><a href="#uv-python-uninstall--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-uninstall--quiet"><a href="#uv-python-uninstall--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-python-uninstall--system-certs"><a href="#uv-python-uninstall--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-python-uninstall--tls-ca-store"><a href="#uv-python-uninstall--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-python-uninstall--verbose"><a href="#uv-python-uninstall--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

### uv python update-shell

Python 실행 파일 디렉터리가 `PATH`에 있도록 합니다.

Python 실행 파일 디렉터리가 `PATH`에 없으면 uv는 관련 셸 구성 파일에 추가하려고 시도합니다.

셸 구성 파일에 실행 파일 디렉터리를 경로에 추가하는 내용이 이미 있지만 그 디렉터리가 `PATH`에 없으면 uv는 오류와 함께 종료됩니다.

Python 실행 파일 디렉터리는 XDG 표준에 따라 결정되며 `uv python dir --bin`으로 확인할 수 있습니다.

<h3 class="cli-reference">사용법</h3>

```
uv python update-shell [OPTIONS]
```

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-python-update-shell--allow-insecure-host"><a href="#uv-python-update-shell--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-update-shell--cache-dir"><a href="#uv-python-update-shell--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-update-shell--color"><a href="#uv-python-update-shell--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-python-update-shell--config-file"><a href="#uv-python-update-shell--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-update-shell--directory"><a href="#uv-python-update-shell--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-update-shell--help"><a href="#uv-python-update-shell--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-python-update-shell--managed-python"><a href="#uv-python-update-shell--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-python-update-shell--no-cache"><a href="#uv-python-update-shell--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-update-shell--no-config"><a href="#uv-python-update-shell--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-update-shell--no-managed-python"><a href="#uv-python-update-shell--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-python-update-shell--no-progress"><a href="#uv-python-update-shell--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-python-update-shell--no-python-downloads"><a href="#uv-python-update-shell--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-python-update-shell--offline"><a href="#uv-python-update-shell--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-python-update-shell--project"><a href="#uv-python-update-shell--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-python-update-shell--quiet"><a href="#uv-python-update-shell--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-python-update-shell--system-certs"><a href="#uv-python-update-shell--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-python-update-shell--tls-ca-store"><a href="#uv-python-update-shell--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-python-update-shell--verbose"><a href="#uv-python-update-shell--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

## uv pip

pip 호환 인터페이스로 Python 패키지를 관리합니다.

<h3 class="cli-reference">사용법</h3>

```
uv pip [OPTIONS] <COMMAND>
```

<h3 class="cli-reference">명령</h3>

<dl class="cli-reference"><dt><a href="#uv-pip-compile"><code>uv pip compile</code></a></dt><dd><p><code>requirements.in</code> 파일을 <code>requirements.txt</code> 또는 <code>pylock.toml</code> 파일로 컴파일합니다.</p></dd>
<dt><a href="#uv-pip-sync"><code>uv pip sync</code></a></dt><dd><p>환경을 <code>requirements.txt</code> 또는 <code>pylock.toml</code> 파일과 동기화합니다.</p></dd>
<dt><a href="#uv-pip-install"><code>uv pip install</code></a></dt><dd><p>환경에 패키지를 설치합니다.</p></dd>
<dt><a href="#uv-pip-uninstall"><code>uv pip uninstall</code></a></dt><dd><p>환경에서 패키지를 제거합니다.</p></dd>
<dt><a href="#uv-pip-freeze"><code>uv pip freeze</code></a></dt><dd><p>환경에 설치된 패키지를 요구 사항 형식으로 나열합니다.</p></dd>
<dt><a href="#uv-pip-list"><code>uv pip list</code></a></dt><dd><p>환경에 설치된 패키지를 표 형식으로 나열합니다.</p></dd>
<dt><a href="#uv-pip-show"><code>uv pip show</code></a></dt><dd><p>설치된 하나 이상의 패키지에 대한 정보를 표시합니다.</p></dd>
<dt><a href="#uv-pip-tree"><code>uv pip tree</code></a></dt><dd><p>환경의 의존성 트리를 표시합니다.</p></dd>
<dt><a href="#uv-pip-check"><code>uv pip check</code></a></dt><dd><p>설치된 패키지의 의존성이 호환되는지 확인합니다.</p></dd>
</dl>

### uv pip compile

`requirements.in` 파일을 `requirements.txt` 또는 `pylock.toml` 파일로 컴파일합니다.

<h3 class="cli-reference">사용법</h3>

```
uv pip compile [OPTIONS] <SRC_FILE|--group <GROUP>>
```

<h3 class="cli-reference">인수</h3>

<dl class="cli-reference"><dt id="uv-pip-compile--src_file"><a href="#uv-pip-compile--src_file"><code>SRC_FILE</code></a></dt><dd><p>주어진 파일에 나열된 패키지를 포함합니다.</p>
<p>지원되는 형식은 <code>requirements.txt</code>, 인라인 메타데이터가 있는 <code>.py</code> 파일, <code>pylock.toml</code>, <code>pyproject.toml</code>, <code>setup.py</code>, <code>setup.cfg</code>입니다.</p>
<p><code>pyproject.toml</code>, <code>setup.py</code> 또는 <code>setup.cfg</code> 파일을 제공하면 uv는 해당 프로젝트의 요구 사항을 추출합니다.</p>
<p><code>-</code>를 제공하면 표준 입력에서 요구 사항을 읽습니다.</p>
<p>요구 사항 파일과 그 안에 있는 요구 사항의 순서는 해석 중에 우선순위를 결정하는 데 사용됩니다.</p>
</dd></dl>

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-pip-compile--all-extras"><a href="#uv-pip-compile--all-extras"><code>--all-extras</code></a></dt><dd><p>모든 선택적 의존성을 포함합니다.</p>
<p><code>pyproject.toml</code>, <code>setup.py</code>, <code>setup.cfg</code> 소스에만 적용됩니다.</p>
</dd><dt id="uv-pip-compile--allow-insecure-host"><a href="#uv-pip-compile--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-compile--annotation-style"><a href="#uv-pip-compile--annotation-style"><code>--annotation-style</code></a> <i>annotation-style</i></dt><dd><p>출력 파일에 포함되는 주석 어노테이션의 스타일로, 각 패키지의 출처를 나타내는 데 사용합니다.</p>
<p>기본값은 <code>split</code>입니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>line</code>:  어노테이션을 쉼표로 구분하여 한 줄에 표시합니다.</li>
<li><code>split</code>:  각 어노테이션을 별도의 줄에 표시합니다.</li>
</ul></dd><dt id="uv-pip-compile--build-constraints"><a href="#uv-pip-compile--build-constraints"><code>--build-constraints</code></a>, <code>--build-constraint</code>, <code>-b</code> <i>build-constraints</i></dt><dd><p>소스 배포판을 빌드할 때 주어진 요구 사항 파일을 사용하여 빌드 의존성을 제한합니다 [env: <code>UV_BUILD_CONSTRAINT</code>=]</p>
<p>제약 조건 파일은 설치되는 요구 사항의 <em>버전</em>만 제어하는 <code>requirements.txt</code> 형태의 파일입니다. 그러나 제약 조건 파일에 패키지를 포함해도 그 패키지의 설치가 유발되지는 <em>않습니다</em>.</p>
</dd><dt id="uv-pip-compile--cache-dir"><a href="#uv-pip-compile--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-compile--cert"><a href="#uv-pip-compile--cert"><code>--cert</code></a> <i>file</i></dt><dd><p>PEM으로 인코딩된 CA 인증서 번들의 경로입니다.</p>
<p>지정하면 기본 인증서 소스를 재정의합니다.</p>
</dd><dt id="uv-pip-compile--color"><a href="#uv-pip-compile--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-pip-compile--config-file"><a href="#uv-pip-compile--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-compile--config-setting"><a href="#uv-pip-compile--config-setting"><code>--config-setting</code></a>, <code>--config-settings</code>, <code>-C</code> <i>config-setting</i></dt><dd><p>PEP 517 빌드 백엔드에 전달할 설정으로, <code>KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-pip-compile--config-settings-package"><a href="#uv-pip-compile--config-settings-package"><code>--config-settings-package</code></a>, <code>--config-settings-package</code> <i>config-settings-package</i></dt><dd><p>특정 패키지의 PEP 517 빌드 백엔드에 전달할 설정으로, <code>PACKAGE:KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-pip-compile--constraints"><a href="#uv-pip-compile--constraints"><code>--constraints</code></a>, <code>--constraint</code>, <code>-c</code> <i>constraints</i></dt><dd><p>주어진 요구 사항 파일을 사용하여 버전을 제한합니다 [env: <code>UV_CONSTRAINT</code>=]</p>
<p>제약 조건 파일은 설치되는 요구 사항의 <em>버전</em>만 제어하는 <code>requirements.txt</code> 형태의 파일입니다. 그러나 제약 조건 파일에 패키지를 포함해도 그 패키지의 설치가 유발되지는 <em>않습니다</em>.</p>
<p>pip의 <code>--constraint</code> 옵션과 동일합니다.</p>
</dd><dt id="uv-pip-compile--custom-compile-command"><a href="#uv-pip-compile--custom-compile-command"><code>--custom-compile-command</code></a> <i>custom-compile-command</i></dt><dd><p><code>uv pip compile</code>이 생성하는 출력 파일의 맨 위에 포함할 헤더 주석입니다.</p>
<p><code>uv pip compile</code>을 감싸는 사용자 지정 빌드 스크립트와 명령을 반영하는 데 사용합니다.</p>
<p><code>UV_CUSTOM_COMPILE_COMMAND</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-compile--default-index"><a href="#uv-pip-compile--default-index"><code>--default-index</code></a> <i>default-index</i></dt><dd><p>기본 패키지 인덱스입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--index</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p><code>UV_DEFAULT_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-compile--directory"><a href="#uv-pip-compile--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-compile--emit-build-options"><a href="#uv-pip-compile--emit-build-options"><code>--emit-build-options</code></a></dt><dd><p>생성되는 출력 파일에 <code>--no-binary</code> 및 <code>--only-binary</code> 항목을 포함합니다.</p>
</dd><dt id="uv-pip-compile--emit-find-links"><a href="#uv-pip-compile--emit-find-links"><code>--emit-find-links</code></a></dt><dd><p>생성되는 출력 파일에 <code>--find-links</code> 항목을 포함합니다.</p>
</dd><dt id="uv-pip-compile--emit-index-annotation"><a href="#uv-pip-compile--emit-index-annotation"><code>--emit-index-annotation</code></a></dt><dd><p>각 패키지를 해석하는 데 사용한 인덱스를 나타내는 주석 어노테이션(예: <code># from https://pypi.org/simple</code>)을 포함합니다.</p>
</dd><dt id="uv-pip-compile--emit-index-url"><a href="#uv-pip-compile--emit-index-url"><code>--emit-index-url</code></a></dt><dd><p>생성되는 출력 파일에 <code>--index-url</code> 및 <code>--extra-index-url</code> 항목을 포함합니다.</p>
</dd><dt id="uv-pip-compile--exclude-newer"><a href="#uv-pip-compile--exclude-newer"><code>--exclude-newer</code></a> <i>exclude-newer</i></dt><dd><p>후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p>날짜는 패키지 버전의 릴리스 날짜가 아니라 각 개별 배포 아티팩트의 업로드 시각(즉, 각 파일이 패키지 인덱스에 업로드된 시각)과 비교합니다.</p>
<p>RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)을 받습니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p><code>exclude-newer</code>를 비활성화하려면 <code>false</code>를 사용하세요.</p>
<p><code>UV_EXCLUDE_NEWER</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-compile--exclude-newer-package"><a href="#uv-pip-compile--exclude-newer-package"><code>--exclude-newer-package</code></a> <i>exclude-newer-package</i></dt><dd><p>특정 패키지에 대해 후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p><code>PACKAGE=DATE</code> 형식의 패키지와 날짜 쌍을 받습니다. 여기서 <code>DATE</code>는 RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)입니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-pip-compile--excludes"><a href="#uv-pip-compile--excludes"><code>--excludes</code></a>, <code>--exclude</code> <i>excludes</i></dt><dd><p>주어진 요구 사항 파일을 사용하여 패키지를 해석에서 제외합니다 [env: <code>UV_EXCLUDE</code>=]</p>
<p>제외 파일은 해석에서 제외할 패키지를 지정하는 <code>requirements.txt</code> 형태의 파일입니다. 패키지를 제외하면 의존성 목록에서 완전히 생략되고, 해석 단계에서 그 패키지의 의존성도 무시됩니다. 제외는 무조건적이므로 요구 사항 지정자와 마커는 무시됩니다. 제공한 파일에 나열된 모든 패키지는 해석된 모든 환경에서 생략됩니다.</p>
</dd><dt id="uv-pip-compile--extra"><a href="#uv-pip-compile--extra"><code>--extra</code></a> <i>extra</i></dt><dd><p>지정한 extra 이름의 선택적 의존성을 포함합니다. 두 번 이상 지정할 수 있습니다.</p>
<p><code>pyproject.toml</code>, <code>setup.py</code>, <code>setup.cfg</code> 소스에만 적용됩니다.</p>
</dd><dt id="uv-pip-compile--extra-index-url"><a href="#uv-pip-compile--extra-index-url"><code>--extra-index-url</code></a> <i>extra-index-url</i></dt><dd><p>(사용 중단: 대신 <code>--index</code>를 사용하세요) <code>--index-url</code>에 더해 사용할 추가 패키지 인덱스 URL입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--index-url</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--extra-index-url</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>UV_EXTRA_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-compile--find-links"><a href="#uv-pip-compile--find-links"><code>--find-links</code></a>, <code>-f</code> <i>find-links</i></dt><dd><p>레지스트리 인덱스에서 찾은 배포판 외에 후보 배포판을 검색할 위치입니다.</p>
<p>경로인 경우 대상은 최상위 수준에 wheel 파일(<code>.whl</code>) 또는 소스 배포판(예: <code>.tar.gz</code> 또는 <code>.zip</code>) 형태의 패키지를 포함하는 디렉터리여야 합니다.</p>
<p>URL인 경우 페이지는 위에서 설명한 형식을 따르는 패키지 파일 링크의 단순 목록을 포함해야 합니다.</p>
<p><code>UV_FIND_LINKS</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-compile--fork-strategy"><a href="#uv-pip-compile--fork-strategy"><code>--fork-strategy</code></a> <i>fork-strategy</i></dt><dd><p>Python 버전과 플랫폼에 걸쳐 주어진 패키지의 여러 버전을 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 지원되는 각 Python 버전(<code>requires-python</code>)에 대해 각 패키지의 최신 버전을 선택하도록 최적화하면서, 플랫폼에 걸쳐 선택되는 버전의 수를 최소화합니다.</p>
<p><code>fewest</code>에서는 uv가 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환되는 이전 버전을 선호하여 각 패키지에 대해 선택되는 버전의 수를 최소화합니다.</p>
<p><code>UV_FORK_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>fewest</code>:  각 패키지에 대해 가장 적은 수의 버전을 선택하도록 최적화합니다. 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환된다면 이전 버전을 선호할 수 있습니다.</li>
<li><code>requires-python</code>:  지원되는 각 Python 버전에 대해 각 패키지의 지원되는 최신 버전을 선택하도록 최적화합니다.</li>
</ul></dd><dt id="uv-pip-compile--format"><a href="#uv-pip-compile--format"><code>--format</code></a> <i>format</i></dt><dd><p>해석 결과를 출력할 형식입니다.</p>
<p><code>requirements.txt</code>와 <code>pylock.toml</code>(PEP 751) 출력 형식을 모두 지원합니다.</p>
<p>출력 파일을 지정하면 uv는 그 파일 확장자에서 출력 형식을 추론합니다. 그렇지 않으면 기본값은 <code>requirements.txt</code>입니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>requirements.txt</code>:  <code>requirements.txt</code> 형식으로 내보냅니다.</li>
<li><code>pylock.toml</code>:  <code>pylock.toml</code> 형식으로 내보냅니다.</li>
</ul></dd><dt id="uv-pip-compile--generate-hashes"><a href="#uv-pip-compile--generate-hashes"><code>--generate-hashes</code></a></dt><dd><p>출력 파일에 배포판 해시를 포함합니다.</p>
</dd><dt id="uv-pip-compile--group"><a href="#uv-pip-compile--group"><code>--group</code></a> <i>group</i></dt><dd><p><code>pyproject.toml</code>에서 지정한 의존성 그룹을 설치합니다.</p>
<p>경로를 지정하지 않으면 작업 디렉터리의 <code>pyproject.toml</code>을 사용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-pip-compile--help"><a href="#uv-pip-compile--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-pip-compile--index"><a href="#uv-pip-compile--index"><code>--index</code></a> <i>index</i></dt><dd><p>기본 인덱스에 더해 의존성을 해석할 때 사용할 인덱스입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--default-index</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--index</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p>상대 경로를 인덱스 이름과 구분하려면 Unix에서는 <code>./</code> 또는 <code>../</code>를, Windows에서는 <code>.\\</code>, <code>..\\</code>, <code>./</code> 또는 <code>../</code>를 사용할 수 있습니다.</p>
<p><code>UV_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-compile--index-strategy"><a href="#uv-pip-compile--index-strategy"><code>--index-strategy</code></a> <i>index-strategy</i></dt><dd><p>여러 인덱스 URL에 대해 해석할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 주어진 패키지를 사용할 수 있는 첫 번째 인덱스에서 멈추고, 해석을 그 첫 번째 인덱스에 있는 것으로 제한합니다(<code>first-index</code>). 이렇게 하면 공격자가 같은 이름의 악성 패키지를 다른 인덱스에 업로드하는 &quot;의존성 혼동(dependency confusion)&quot; 공격을 방지합니다.</p>
<p><code>UV_INDEX_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>first-index</code>:  주어진 패키지 이름에 일치하는 항목을 반환하는 첫 번째 인덱스의 결과만 사용합니다.</li>
<li><code>unsafe-first-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하되, 첫 번째 인덱스의 버전을 모두 소진한 뒤 다음 인덱스로 넘어갑니다.</li>
<li><code>unsafe-best-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하고 발견된 &quot;최선의&quot; 버전을 선호합니다. 패키지 버전이 여러 인덱스에 있으면 첫 번째 인덱스의 항목만 봅니다.</li>
</ul></dd><dt id="uv-pip-compile--index-url"><a href="#uv-pip-compile--index-url"><code>--index-url</code></a>, <code>-i</code> <i>index-url</i></dt><dd><p>(사용 중단: 대신 <code>--default-index</code>를 사용하세요) Python 패키지 인덱스의 URL입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--extra-index-url</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>UV_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-compile--keyring-provider"><a href="#uv-pip-compile--keyring-provider"><code>--keyring-provider</code></a> <i>keyring-provider</i></dt><dd><p>인덱스 URL 인증에 <code>keyring</code> 사용을 시도합니다.</p>
<p>현재는 <code>--keyring-provider subprocess</code>만 지원하며, 이는 uv가 <code>keyring</code> CLI를 사용하여 인증을 처리하도록 구성합니다.</p>
<p>기본값은 <code>disabled</code>입니다.</p>
<p><code>UV_KEYRING_PROVIDER</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disabled</code>:  자격 증명 조회에 keyring을 사용하지 않습니다.</li>
<li><code>subprocess</code>:  자격 증명 조회에 <code>keyring</code> 명령을 사용합니다.</li>
</ul></dd><dt id="uv-pip-compile--link-mode"><a href="#uv-pip-compile--link-mode"><code>--link-mode</code></a> <i>link-mode</i></dt><dd><p>전역 캐시에서 패키지를 설치할 때 사용할 방법입니다.</p>
<p>이 옵션은 소스 배포판을 빌드할 때만 사용됩니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>clone</code>(Copy-on-Write라고도 함)이고, Windows에서는 <code>hardlink</code>입니다.</p>
<p>경고: 심볼릭 링크 링크 모드는 캐시와 대상 환경을 긴밀하게 결합하므로 사용을 권장하지 않습니다. 예를 들어 캐시를 비우면(<code>uv cache clean</code>) 기반이 되는 소스 파일이 제거되어 설치된 모든 패키지가 깨집니다. 심볼릭 링크는 주의해서 사용하세요.</p>
<p><code>UV_LINK_MODE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>clone</code>:  소스의 패키지를 대상으로 클론(즉, copy-on-write)합니다.</li>
<li><code>copy</code>:  소스의 패키지를 대상으로 복사합니다.</li>
<li><code>hardlink</code>:  소스의 패키지를 대상으로 하드 링크합니다.</li>
<li><code>symlink</code>:  소스의 패키지를 대상으로 심볼릭 링크합니다.</li>
</ul></dd><dt id="uv-pip-compile--managed-python"><a href="#uv-pip-compile--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-pip-compile--no-annotate"><a href="#uv-pip-compile--no-annotate"><code>--no-annotate</code></a></dt><dd><p>각 패키지의 출처를 나타내는 주석 어노테이션을 제외합니다.</p>
</dd><dt id="uv-pip-compile--no-binary"><a href="#uv-pip-compile--no-binary"><code>--no-binary</code></a> <i>no-binary</i></dt><dd><p>미리 빌드된 wheel을 설치하지 않습니다.</p>
<p>주어진 패키지는 소스에서 빌드되어 설치됩니다. 리졸버는 가능한 경우 패키지 메타데이터를 추출하기 위해 여전히 미리 빌드된 wheel을 사용합니다.</p>
<p>여러 패키지를 제공할 수 있습니다. <code>:all:</code>로 모든 패키지의 바이너리를 비활성화합니다. <code>:none:</code>으로 이전에 지정한 패키지를 지웁니다.</p>
</dd><dt id="uv-pip-compile--no-build"><a href="#uv-pip-compile--no-build"><code>--no-build</code></a></dt><dd><p>소스 배포판을 빌드하지 않습니다.</p>
<p>활성화하면 uv는 이전에 빌드한 소스 배포판의 캐시된 wheel을 재사용하지만, 소스 배포판을 빌드해야 하는 작업은 오류와 함께 종료됩니다. uv는 편집 가능한 요구 사항을 여전히 빌드할 수 있으며, 해당 빌드 백엔드는 임의의 Python 코드를 실행할 수 있습니다.</p>
<p><code>--only-binary :all:</code>의 별칭입니다.</p>
</dd><dt id="uv-pip-compile--no-build-isolation"><a href="#uv-pip-compile--no-build-isolation"><code>--no-build-isolation</code></a></dt><dd><p>소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
<p><code>UV_NO_BUILD_ISOLATION</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-compile--no-build-isolation-package"><a href="#uv-pip-compile--no-build-isolation-package"><code>--no-build-isolation-package</code></a> <i>no-build-isolation-package</i></dt><dd><p>특정 패키지의 소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 해당 패키지의 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
</dd><dt id="uv-pip-compile--no-cache"><a href="#uv-pip-compile--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-compile--no-deps"><a href="#uv-pip-compile--no-deps"><code>--no-deps</code></a></dt><dd><p>패키지 의존성을 무시하고, 대신 명령줄에 명시적으로 나열한 패키지만 결과 요구 사항 파일에 추가합니다.</p>
</dd><dt id="uv-pip-compile--no-emit-package"><a href="#uv-pip-compile--no-emit-package"><code>--no-emit-package</code></a>, <code>--unsafe-package</code> <i>no-emit-package</i></dt><dd><p>출력 해석 결과에서 생략할 패키지를 지정합니다. 그 의존성은 여전히 해석 결과에 포함됩니다. pip-compile의 <code>--unsafe-package</code> 옵션과 동일합니다.</p>
</dd><dt id="uv-pip-compile--no-header"><a href="#uv-pip-compile--no-header"><code>--no-header</code></a></dt><dd><p>생성되는 출력 파일의 맨 위에 있는 주석 헤더를 제외합니다.</p>
</dd><dt id="uv-pip-compile--no-index"><a href="#uv-pip-compile--no-index"><code>--no-index</code></a></dt><dd><p>레지스트리 인덱스(예: PyPI)를 무시하고, 대신 직접 URL 의존성과 <code>--find-links</code>로 제공한 의존성에 의존합니다.</p>
</dd><dt id="uv-pip-compile--no-managed-python"><a href="#uv-pip-compile--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-pip-compile--no-progress"><a href="#uv-pip-compile--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-pip-compile--no-python-downloads"><a href="#uv-pip-compile--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-pip-compile--no-sources"><a href="#uv-pip-compile--no-sources"><code>--no-sources</code></a></dt><dd><p>의존성을 해석할 때 <code>tool.uv.sources</code> 테이블을 무시합니다. 워크스페이스, Git, URL 또는 로컬 경로 소스를 사용하는 대신 표준을 준수하는 게시 가능한 패키지 메타데이터를 기준으로 잠그는 데 사용합니다.</p>
<p><code>UV_NO_SOURCES</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-compile--no-sources-package"><a href="#uv-pip-compile--no-sources-package"><code>--no-sources-package</code></a> <i>no-sources-package</i></dt><dd><p>지정한 패키지에 대해 <code>tool.uv.sources</code> 테이블의 소스를 사용하지 않습니다 [env: <code>UV_NO_SOURCES_PACKAGE</code>=]</p>
</dd><dt id="uv-pip-compile--no-strip-extras"><a href="#uv-pip-compile--no-strip-extras"><code>--no-strip-extras</code></a></dt><dd><p>출력 파일에 extra를 포함합니다.</p>
<p>extra가 끌어오는 패키지는 이미 출력 파일에 의존성으로 직접 포함되므로, 기본적으로 uv는 extra를 제거합니다. 또한 <code>--no-strip-extras</code>로 생성한 출력 파일은 <code>install</code> 및 <code>sync</code> 호출에서 제약 조건 파일로 사용할 수 없습니다.</p>
</dd><dt id="uv-pip-compile--no-strip-markers"><a href="#uv-pip-compile--no-strip-markers"><code>--no-strip-markers</code></a></dt><dd><p>출력 파일에 환경 마커를 포함합니다.</p>
<p><code>compile</code>이 생성하는 해석 결과는 대상 환경에 대해서만 올바름이 보장되므로, 기본적으로 uv는 환경 마커를 제거합니다.</p>
</dd><dt id="uv-pip-compile--offline"><a href="#uv-pip-compile--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-pip-compile--only-binary"><a href="#uv-pip-compile--only-binary"><code>--only-binary</code></a> <i>only-binary</i></dt><dd><p>미리 빌드된 wheel만 사용하고, 소스 배포판을 빌드하지 않습니다.</p>
<p>활성화하면 uv는 이전에 빌드한 소스 배포판의 캐시된 wheel을 재사용하지만, 주어진 패키지의 소스 배포판을 빌드해야 하는 작업은 오류와 함께 종료됩니다. uv는 편집 가능한 요구 사항을 여전히 빌드할 수 있으며, 해당 빌드 백엔드는 임의의 Python 코드를 실행할 수 있습니다.</p>
<p>여러 패키지를 제공할 수 있습니다. <code>:all:</code>로 모든 패키지에 wheel을 요구합니다. <code>:none:</code>으로 이전에 지정한 패키지를 지웁니다.</p>
</dd><dt id="uv-pip-compile--output-file"><a href="#uv-pip-compile--output-file"><code>--output-file</code></a>, <code>-o</code> <i>output-file</i></dt><dd><p>컴파일된 요구 사항을 주어진 <code>requirements.txt</code> 또는 <code>pylock.toml</code> 파일에 씁니다.</p>
<p>파일이 이미 있으면 <code>--upgrade</code>도 함께 지정하지 않는 한 의존성을 해석할 때 기존 버전을 선호합니다.</p>
</dd><dt id="uv-pip-compile--overrides"><a href="#uv-pip-compile--overrides"><code>--overrides</code></a>, <code>--override</code> <i>overrides</i></dt><dd><p>주어진 요구 사항 파일을 사용하여 버전을 재정의합니다 [env: <code>UV_OVERRIDE</code>=]</p>
<p>재정의 파일은 구성 패키지가 선언한 요구 사항과 관계없이, 그리고 잘못된 해석으로 간주될지와 관계없이 요구 사항의 특정 버전을 강제로 설치하는 <code>requirements.txt</code> 형태의 파일입니다.</p>
<p>제약 조건은 구성 패키지의 요구 사항과 결합된다는 점에서 <em>추가적</em>인 반면, 재정의는 구성 패키지의 요구 사항을 완전히 대체한다는 점에서 <em>절대적</em>입니다.</p>
</dd><dt id="uv-pip-compile--prerelease"><a href="#uv-pip-compile--prerelease"><code>--prerelease</code></a> <i>prerelease</i></dt><dd><p>사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 안정 버전 후보를 선호하며, 활성 제약 조건을 충족하는 모든 안정 버전 후보가 거부된 뒤에만 사전 릴리스로 대체합니다(<code>if-necessary</code>).</p>
<p><code>UV_PRERELEASE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disallow</code>:  모든 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>allow</code>:  모든 사전 릴리스 버전을 허용합니다.</li>
<li><code>if-necessary</code>:  안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다.</li>
<li><code>explicit</code>:  명시적인 사전 릴리스 지정자가 있는 직접 관리하는(first-party) 패키지에 대해 안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다. 다른 모든 패키지에는 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>if-necessary-or-explicit</code>:  <code>if-necessary</code>의 사용 중단된 별칭입니다.</li>
</ul></dd><dt id="uv-pip-compile--prerelease-package"><a href="#uv-pip-compile--prerelease-package"><code>--prerelease-package</code></a> <i>prerelease-package</i></dt><dd><p>특정 패키지의 사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p><code>PACKAGE=MODE</code> 형식의 패키지와 모드 쌍을 받습니다. 여기서 <code>MODE</code>는 <code>--prerelease</code>가 받는 모든 값입니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-pip-compile--project"><a href="#uv-pip-compile--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-compile--python"><a href="#uv-pip-compile--python"><code>--python</code></a>, <code>-p</code> <i>python</i></dt><dd><p>해석 중에 사용할 Python 인터프리터입니다.</p>
<p>wheel이 없을 때 패키지 메타데이터를 확인하기 위해 소스 배포판을 빌드하려면 Python 인터프리터가 필요합니다.</p>
<p><code>--python-version</code>을 지정하지 않으면 인터프리터는 기본 최소 Python 버전을 결정하는 데도 사용됩니다.</p>
<p>이 옵션은 <code>UV_PYTHON</code>을 따르지만, 환경 변수로 설정한 경우에는 <code>--python-version</code>이 이를 재정의합니다.</p>
<p>Python 검색과 지원되는 요청 형식에 대한 자세한 내용은 <a href="#uv-python">uv python</a>을 참고하세요.</p>
</dd><dt id="uv-pip-compile--python-platform"><a href="#uv-pip-compile--python-platform"><code>--python-platform</code></a> <i>python-platform</i></dt><dd><p>요구 사항을 해석할 대상 플랫폼입니다.</p>
<p><code>x86_64-unknown-linux-gnu</code> 또는 <code>aarch64-apple-darwin</code>처럼 대상 플랫폼을 CPU, 공급업체, 운영 체제 이름으로 설명하는 문자열인 &quot;타깃 트리플(target triple)&quot;로 나타냅니다.</p>
<p>macOS(Darwin)를 대상으로 할 때 기본 최소 버전은 <code>13.0</code>입니다. 다른 최소 버전(예: <code>14.0</code>)을 지정하려면 <code>MACOSX_DEPLOYMENT_TARGET</code>을 사용하세요.</p>
<p>iOS를 대상으로 할 때 기본 최소 버전은 <code>13.0</code>입니다. 다른 최소 버전(예: <code>14.0</code>)을 지정하려면 <code>IPHONEOS_DEPLOYMENT_TARGET</code>을 사용하세요.</p>
<p>Android를 대상으로 할 때 기본 최소 Android API 수준은 <code>24</code>입니다. 다른 최소 버전(예: <code>26</code>)을 지정하려면 <code>ANDROID_API_LEVEL</code>을 사용하세요.</p>
<p>가능한 값:</p>
<ul>
<li><code>windows</code>:  Windows의 기본 타깃인 <code>x86_64-pc-windows-msvc</code>의 별칭입니다.</li>
<li><code>linux</code>:  Linux의 기본 타깃인 <code>x86_64-unknown-linux-gnu</code>의 별칭입니다.</li>
<li><code>macos</code>:  macOS의 기본 타깃인 <code>aarch64-apple-darwin</code>의 별칭입니다.</li>
<li><code>x86_64-pc-windows-msvc</code>:  64비트 x86 Windows 타깃입니다.</li>
<li><code>aarch64-pc-windows-msvc</code>:  ARM64 Windows 타깃입니다.</li>
<li><code>i686-pc-windows-msvc</code>:  32비트 x86 Windows 타깃입니다.</li>
<li><code>x86_64-unknown-linux-gnu</code>:  x86 Linux 타깃입니다. <code>x86_64-manylinux_2_28</code>과 동일합니다.</li>
<li><code>aarch64-apple-darwin</code>:  Apple Silicon 기기에서 볼 수 있는 ARM 기반 macOS 타깃입니다.</li>
<li><code>x86_64-apple-darwin</code>:  x86 macOS 타깃입니다.</li>
<li><code>aarch64-unknown-linux-gnu</code>:  ARM64 Linux 타깃입니다. <code>aarch64-manylinux_2_28</code>과 동일합니다.</li>
<li><code>aarch64-unknown-linux-musl</code>:  ARM64 Linux 타깃입니다.</li>
<li><code>x86_64-unknown-linux-musl</code>:  <code>x86_64</code> Linux 타깃입니다.</li>
<li><code>riscv64-unknown-linux</code>:  RISCV64 Linux 타깃입니다.</li>
<li><code>x86_64-manylinux2014</code>:  <code>manylinux2014</code> 플랫폼용 <code>x86_64</code> 타깃입니다. <code>x86_64-manylinux_2_17</code>과 동일합니다.</li>
<li><code>x86_64-manylinux_2_17</code>:  <code>manylinux_2_17</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_28</code>:  <code>manylinux_2_28</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_31</code>:  <code>manylinux_2_31</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_32</code>:  <code>manylinux_2_32</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_33</code>:  <code>manylinux_2_33</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_34</code>:  <code>manylinux_2_34</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_35</code>:  <code>manylinux_2_35</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_36</code>:  <code>manylinux_2_36</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_37</code>:  <code>manylinux_2_37</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_38</code>:  <code>manylinux_2_38</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_39</code>:  <code>manylinux_2_39</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_40</code>:  <code>manylinux_2_40</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>aarch64-manylinux2014</code>:  <code>manylinux2014</code> 플랫폼용 ARM64 타깃입니다. <code>aarch64-manylinux_2_17</code>과 동일합니다.</li>
<li><code>aarch64-manylinux_2_17</code>:  <code>manylinux_2_17</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_28</code>:  <code>manylinux_2_28</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_31</code>:  <code>manylinux_2_31</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_32</code>:  <code>manylinux_2_32</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_33</code>:  <code>manylinux_2_33</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_34</code>:  <code>manylinux_2_34</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_35</code>:  <code>manylinux_2_35</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_36</code>:  <code>manylinux_2_36</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_37</code>:  <code>manylinux_2_37</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_38</code>:  <code>manylinux_2_38</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_39</code>:  <code>manylinux_2_39</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_40</code>:  <code>manylinux_2_40</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-linux-android</code>:  ARM64 Android 타깃입니다.</li>
<li><code>x86_64-linux-android</code>:  <code>x86_64</code> Android 타깃입니다.</li>
<li><code>wasm32-pyodide2024</code>:  Pyodide 2024 플랫폼을 사용하는 wasm32 타깃입니다. Python 3.12와 함께 사용하기 위한 것입니다. <a href="https://pyodide.org/en/stable/development/abi/312.html">https://pyodide.org/en/stable/development/abi/312.html</a>을 참고하세요.</li>
<li><code>wasm32-pyodide2025</code>:  Pyodide 2025 플랫폼을 사용하는 wasm32 타깃입니다. Python 3.13과 함께 사용하기 위한 것입니다. <a href="https://pyodide.org/en/stable/development/abi/313.html">https://pyodide.org/en/stable/development/abi/313.html</a>을 참고하세요.</li>
<li><code>wasm32-pyemscripten_2026_0</code>:  <code>pyemscripten_2026_0</code> 플랫폼을 사용하는 wasm32 타깃입니다. Python 3.14와 함께 사용하기 위한 것입니다. <a href="https://pyodide.org/en/stable/development/abi/314.html">https://pyodide.org/en/stable/development/abi/314.html</a>을 참고하세요.</li>
<li><code>arm64-apple-ios</code>:  iOS 기기용 ARM64 타깃입니다.</li>
<li><code>arm64-apple-ios-simulator</code>:  iOS 시뮬레이터용 ARM64 타깃입니다.</li>
<li><code>x86_64-apple-ios-simulator</code>:  iOS 시뮬레이터용 <code>x86_64</code> 타깃입니다.</li>
</ul></dd><dt id="uv-pip-compile--python-version"><a href="#uv-pip-compile--python-version"><code>--python-version</code></a> <i>python-version</i></dt><dd><p>해석에 사용할 Python 버전입니다.</p>
<p>예를 들면 <code>3.8</code> 또는 <code>3.8.17</code>입니다.</p>
<p>기본값은 해석에 사용하는 Python 인터프리터의 버전입니다.</p>
<p>해석된 요구 사항이 지원해야 하는 최소 Python 버전을 정의합니다.</p>
<p>패치 버전을 생략하면 최소 패치 버전으로 가정합니다. 예를 들어 <code>3.8</code>은 <code>3.8.0</code>으로 매핑됩니다.</p>
</dd><dt id="uv-pip-compile--quiet"><a href="#uv-pip-compile--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-pip-compile--refresh"><a href="#uv-pip-compile--refresh"><code>--refresh</code></a></dt><dd><p>캐시된 모든 데이터를 새로 고칩니다.</p>
</dd><dt id="uv-pip-compile--refresh-package"><a href="#uv-pip-compile--refresh-package"><code>--refresh-package</code></a> <i>refresh-package</i></dt><dd><p>특정 패키지의 캐시된 데이터를 새로 고칩니다.</p>
</dd><dt id="uv-pip-compile--require-build-hashes"><a href="#uv-pip-compile--require-build-hashes"><code>--require-build-hashes</code></a></dt><dd><p>모든 빌드 의존성에 해시를 요구합니다.</p>
<p>해시가 포함된 요구 사항은 <code>--build-constraint</code>에 전달하는 파일로 제공하세요. 런타임 의존성에는 해시를 요구하지 않습니다.</p>
<p>번들로 포함된 <code>uv_build</code> 백엔드는 uv 실행 파일의 일부이므로 uv가 이를 사용할 때는 해시가 필요하지 않습니다. 빌드 격리를 비활성화하면 빌드 의존성이 이미 설치되어 있어야 하며 그 해시는 확인하지 않습니다.</p>
</dd><dt id="uv-pip-compile--resolution"><a href="#uv-pip-compile--resolution"><code>--resolution</code></a> <i>resolution</i></dt><dd><p>주어진 패키지 요구 사항에 대해 호환되는 여러 버전 중에서 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 각 패키지의 호환되는 최신 버전을 사용합니다(<code>highest</code>).</p>
<p><code>UV_RESOLUTION</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>highest</code>:  각 패키지의 호환되는 가장 높은 버전으로 해석합니다.</li>
<li><code>lowest</code>:  각 패키지의 호환되는 가장 낮은 버전으로 해석합니다.</li>
<li><code>lowest-direct</code>:  직접 의존성은 호환되는 가장 낮은 버전으로, 전이 의존성은 호환되는 가장 높은 버전으로 해석합니다.</li>
</ul></dd><dt id="uv-pip-compile--system"><a href="#uv-pip-compile--system"><code>--system</code></a></dt><dd><p>패키지를 시스템 Python 환경에 설치합니다 [env: UV_PIP_SYSTEM_PYTHON=]</p>
<p>기본적으로 uv는 현재 작업 디렉터리나 상위 디렉터리의 가상 환경을 사용하고, 없으면 <code>PATH</code>에서 Python 실행 파일을 검색합니다. <code>--system</code> 옵션은 가상 환경의 Python을 사용하지 않고 검색을 시스템 경로로 제한하도록 uv에 지시합니다.</p>
</dd><dt id="uv-pip-compile--system-certs"><a href="#uv-pip-compile--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-pip-compile--tls-ca-store"><a href="#uv-pip-compile--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-pip-compile--torch-backend"><a href="#uv-pip-compile--torch-backend"><code>--torch-backend</code></a> <i>torch-backend</i></dt><dd><p>PyTorch 생태계의 패키지를 가져올 때 사용할 백엔드입니다(예: <code>cpu</code>, <code>cu126</code> 또는 <code>auto</code>).</p>
<p>설정하면 uv는 PyTorch 생태계의 패키지에 대해 구성된 인덱스 URL을 무시하고 대신 정의된 백엔드를 사용합니다.</p>
<p>예를 들어 <code>cpu</code>로 설정하면 uv는 CPU 전용 PyTorch 인덱스를 사용하고, <code>cu126</code>으로 설정하면 CUDA 12.6용 PyTorch 인덱스를 사용합니다.</p>
<p><code>auto</code> 모드는 현재 설치된 CUDA 드라이버를 기준으로 적절한 PyTorch 인덱스를 감지하려고 시도합니다.</p>
<p>이 옵션은 미리 보기 상태이며 향후 어떤 릴리스에서든 변경될 수 있습니다.</p>
<p><code>UV_TORCH_BACKEND</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>auto</code>:  운영 체제와 CUDA 드라이버 버전을 기준으로 적절한 PyTorch 인덱스를 선택합니다.</li>
<li><code>cpu</code>:  CPU 전용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu132</code>:  CUDA 13.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu130</code>:  CUDA 13.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu129</code>:  CUDA 12.9용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu128</code>:  CUDA 12.8용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu126</code>:  CUDA 12.6용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu125</code>:  CUDA 12.5용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu124</code>:  CUDA 12.4용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu123</code>:  CUDA 12.3용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu122</code>:  CUDA 12.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu121</code>:  CUDA 12.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu120</code>:  CUDA 12.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu118</code>:  CUDA 11.8용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu117</code>:  CUDA 11.7용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu116</code>:  CUDA 11.6용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu115</code>:  CUDA 11.5용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu114</code>:  CUDA 11.4용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu113</code>:  CUDA 11.3용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu112</code>:  CUDA 11.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu111</code>:  CUDA 11.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu110</code>:  CUDA 11.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu102</code>:  CUDA 10.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu101</code>:  CUDA 10.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu100</code>:  CUDA 10.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu92</code>:  CUDA 9.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu91</code>:  CUDA 9.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu90</code>:  CUDA 9.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu80</code>:  CUDA 8.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm7.2</code>:  ROCm 7.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm7.1</code>:  ROCm 7.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm7.0</code>:  ROCm 7.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm6.4</code>:  ROCm 6.4용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm6.3</code>:  ROCm 6.3용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm6.2.4</code>:  ROCm 6.2.4용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm6.2</code>:  ROCm 6.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm6.1</code>:  ROCm 6.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm6.0</code>:  ROCm 6.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.7</code>:  ROCm 5.7용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.6</code>:  ROCm 5.6용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.5</code>:  ROCm 5.5용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.4.2</code>:  ROCm 5.4.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.4</code>:  ROCm 5.4용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.3</code>:  ROCm 5.3용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.2</code>:  ROCm 5.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.1.1</code>:  ROCm 5.1.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm4.2</code>:  ROCm 4.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm4.1</code>:  ROCm 4.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm4.0.1</code>:  ROCm 4.0.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>xpu</code>:  Intel XPU용 PyTorch 인덱스를 사용합니다.</li>
</ul></dd><dt id="uv-pip-compile--universal"><a href="#uv-pip-compile--universal"><code>--universal</code></a></dt><dd><p>범용 해석을 수행하여 모든 운영 체제, 아키텍처, Python 구현과 호환되는 단일 <code>requirements.txt</code> 출력 파일을 생성하려고 시도합니다.</p>
<p>범용 모드에서는 현재 Python 버전(또는 사용자가 제공한 <code>--python-version</code>)을 하한으로 취급합니다. 예를 들어 <code>--universal --python-version 3.7</code>은 Python 3.7 이상에 대한 범용 해석을 생성합니다.</p>
<p><code>--no-strip-markers</code>를 함께 적용합니다.</p>
</dd><dt id="uv-pip-compile--upgrade"><a href="#uv-pip-compile--upgrade"><code>--upgrade</code></a>, <code>-U</code></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 패키지 업그레이드를 허용합니다. <code>--refresh</code>를 함께 적용합니다.</p>
</dd><dt id="uv-pip-compile--upgrade-package"><a href="#uv-pip-compile--upgrade-package"><code>--upgrade-package</code></a>, <code>-P</code> <i>upgrade-package</i></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 특정 패키지의 업그레이드를 허용합니다. <code>--refresh-package</code>를 함께 적용합니다.</p>
</dd><dt id="uv-pip-compile--verbose"><a href="#uv-pip-compile--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

### uv pip sync

환경을 `requirements.txt` 또는 `pylock.toml` 파일과 동기화합니다.

환경을 동기화할 때 `requirements.txt` 또는 `pylock.toml` 파일에 나열되지 않은 패키지는 제거됩니다. 불필요한 패키지를 유지하려면 대신 `uv pip install`을 사용하세요.

입력 파일은 `pip compile` 또는 `uv export` 작업의 출력으로 간주되며, 이 경우 모든 전이 의존성을 포함합니다. 전이 의존성이 파일에 없으면 설치되지 않습니다. 누락된 전이 의존성이 있을 때 경고하려면 `--strict`를 사용하세요.

<h3 class="cli-reference">사용법</h3>

```
uv pip sync [OPTIONS] <SRC_FILE>...
```

<h3 class="cli-reference">인수</h3>

<dl class="cli-reference"><dt id="uv-pip-sync--src_file"><a href="#uv-pip-sync--src_file"><code>SRC_FILE</code></a></dt><dd><p>주어진 파일에 나열된 패키지를 포함합니다.</p>
<p>지원되는 형식은 <code>requirements.txt</code>, 인라인 메타데이터가 있는 <code>.py</code> 파일, <code>pylock.toml</code>, <code>pyproject.toml</code>, <code>setup.py</code>, <code>setup.cfg</code>입니다.</p>
<p><code>pyproject.toml</code>, <code>setup.py</code> 또는 <code>setup.cfg</code> 파일을 제공하면 uv는 해당 프로젝트의 요구 사항을 추출합니다.</p>
<p><code>-</code>를 제공하면 표준 입력에서 요구 사항을 읽습니다.</p>
</dd></dl>

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-pip-sync--all-extras"><a href="#uv-pip-sync--all-extras"><code>--all-extras</code></a></dt><dd><p>모든 선택적 의존성을 포함합니다.</p>
<p><code>pylock.toml</code>, <code>pyproject.toml</code>, <code>setup.py</code>, <code>setup.cfg</code> 소스에만 적용됩니다.</p>
</dd><dt id="uv-pip-sync--allow-empty-requirements"><a href="#uv-pip-sync--allow-empty-requirements"><code>--allow-empty-requirements</code></a></dt><dd><p>빈 요구 사항의 동기화를 허용합니다. 이 경우 환경에서 모든 패키지가 제거됩니다.</p>
</dd><dt id="uv-pip-sync--allow-insecure-host"><a href="#uv-pip-sync--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-sync--break-system-packages"><a href="#uv-pip-sync--break-system-packages"><code>--break-system-packages</code></a></dt><dd><p>uv가 <code>EXTERNALLY-MANAGED</code> Python 설치본을 수정하도록 허용합니다.</p>
<p>경고: <code>--break-system-packages</code>는 지속적 통합(CI) 환경에서 <code>apt</code> 같은 외부 패키지 관리자가 관리하는 Python 설치본에 설치할 때 사용하기 위한 것입니다. 그러한 Python 설치본은 다른 패키지 관리자(uv나 <code>pip</code> 등)에 의한 수정을 명시적으로 권장하지 않으므로 주의해서 사용해야 합니다.</p>
<p><code>UV_BREAK_SYSTEM_PACKAGES</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-sync--build-constraints"><a href="#uv-pip-sync--build-constraints"><code>--build-constraints</code></a>, <code>--build-constraint</code>, <code>-b</code> <i>build-constraints</i></dt><dd><p>소스 배포판을 빌드할 때 주어진 요구 사항 파일을 사용하여 빌드 의존성을 제한합니다 [env: <code>UV_BUILD_CONSTRAINT</code>=]</p>
<p>제약 조건 파일은 설치되는 요구 사항의 <em>버전</em>만 제어하는 <code>requirements.txt</code> 형태의 파일입니다. 그러나 제약 조건 파일에 패키지를 포함해도 그 패키지의 설치가 유발되지는 <em>않습니다</em>.</p>
</dd><dt id="uv-pip-sync--cache-dir"><a href="#uv-pip-sync--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-sync--cert"><a href="#uv-pip-sync--cert"><code>--cert</code></a> <i>file</i></dt><dd><p>PEM으로 인코딩된 CA 인증서 번들의 경로입니다.</p>
<p>지정하면 기본 인증서 소스를 재정의합니다.</p>
</dd><dt id="uv-pip-sync--check"><a href="#uv-pip-sync--check"><code>--check</code></a></dt><dd><p>환경을 수정하지 않고 요구 사항과 일치하는지 확인합니다.</p>
<p>필요한 변경 사항을 해석하여 보고하고, 변경이 필요하면 코드 1로 종료합니다.</p>
</dd><dt id="uv-pip-sync--color"><a href="#uv-pip-sync--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-pip-sync--compile-bytecode"><a href="#uv-pip-sync--compile-bytecode"><code>--compile-bytecode</code></a>, <code>--compile</code></dt><dd><p>설치 후 Python 파일을 바이트코드로 컴파일합니다.</p>
<p>기본적으로 uv는 Python(<code>.py</code>) 파일을 바이트코드(<code>__pycache__/*.pyc</code>)로 컴파일하지 않으며, 대신 모듈을 처음 임포트할 때 지연 방식으로 컴파일이 수행됩니다. CLI 애플리케이션이나 Docker 컨테이너처럼 시작 시간이 중요한 사용 사례에서는 이 옵션을 활성화하여 설치 시간이 길어지는 대신 시작 시간을 줄일 수 있습니다.</p>
<p>활성화하면 설치 작업(예: <code>uv pip install</code>)은 설치되거나 다시 설치된 Python 파일을 컴파일합니다. 동기화 작업을 수행하는 명령(예: <code>uv sync</code> 또는 <code>uv run</code>)은 수정되지 않는 패키지를 포함하여 site-packages 디렉터리 전체를 처리합니다.</p>
<p><code>UV_COMPILE_BYTECODE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-sync--config-file"><a href="#uv-pip-sync--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-sync--config-setting"><a href="#uv-pip-sync--config-setting"><code>--config-setting</code></a>, <code>--config-settings</code>, <code>-C</code> <i>config-setting</i></dt><dd><p>PEP 517 빌드 백엔드에 전달할 설정으로, <code>KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-pip-sync--config-settings-package"><a href="#uv-pip-sync--config-settings-package"><code>--config-settings-package</code></a>, <code>--config-settings-package</code> <i>config-settings-package</i></dt><dd><p>특정 패키지의 PEP 517 빌드 백엔드에 전달할 설정으로, <code>PACKAGE:KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-pip-sync--constraints"><a href="#uv-pip-sync--constraints"><code>--constraints</code></a>, <code>--constraint</code>, <code>-c</code> <i>constraints</i></dt><dd><p>주어진 요구 사항 파일을 사용하여 버전을 제한합니다 [env: <code>UV_CONSTRAINT</code>=]</p>
<p>제약 조건 파일은 설치되는 요구 사항의 <em>버전</em>만 제어하는 <code>requirements.txt</code> 형태의 파일입니다. 그러나 제약 조건 파일에 패키지를 포함해도 그 패키지의 설치가 유발되지는 <em>않습니다</em>.</p>
<p>pip의 <code>--constraint</code> 옵션과 동일합니다.</p>
</dd><dt id="uv-pip-sync--default-index"><a href="#uv-pip-sync--default-index"><code>--default-index</code></a> <i>default-index</i></dt><dd><p>기본 패키지 인덱스입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--index</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p><code>UV_DEFAULT_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-sync--directory"><a href="#uv-pip-sync--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-sync--dry-run"><a href="#uv-pip-sync--dry-run"><code>--dry-run</code></a></dt><dd><p>모의 실행을 수행합니다. 즉, 실제로 아무것도 설치하지 않고 의존성을 해석하여 결과 계획을 출력합니다.</p>
</dd><dt id="uv-pip-sync--exclude-newer"><a href="#uv-pip-sync--exclude-newer"><code>--exclude-newer</code></a> <i>exclude-newer</i></dt><dd><p>후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p>날짜는 패키지 버전의 릴리스 날짜가 아니라 각 개별 배포 아티팩트의 업로드 시각(즉, 각 파일이 패키지 인덱스에 업로드된 시각)과 비교합니다.</p>
<p>RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)을 받습니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p><code>exclude-newer</code>를 비활성화하려면 <code>false</code>를 사용하세요.</p>
<p><code>UV_EXCLUDE_NEWER</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-sync--exclude-newer-package"><a href="#uv-pip-sync--exclude-newer-package"><code>--exclude-newer-package</code></a> <i>exclude-newer-package</i></dt><dd><p>특정 패키지에 대해 후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p><code>PACKAGE=DATE</code> 형식의 패키지와 날짜 쌍을 받습니다. 여기서 <code>DATE</code>는 RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)입니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-pip-sync--extra"><a href="#uv-pip-sync--extra"><code>--extra</code></a> <i>extra</i></dt><dd><p>지정한 extra 이름의 선택적 의존성을 포함합니다. 두 번 이상 지정할 수 있습니다.</p>
<p><code>pylock.toml</code>, <code>pyproject.toml</code>, <code>setup.py</code>, <code>setup.cfg</code> 소스에만 적용됩니다.</p>
</dd><dt id="uv-pip-sync--extra-index-url"><a href="#uv-pip-sync--extra-index-url"><code>--extra-index-url</code></a> <i>extra-index-url</i></dt><dd><p>(사용 중단: 대신 <code>--index</code>를 사용하세요) <code>--index-url</code>에 더해 사용할 추가 패키지 인덱스 URL입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--index-url</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--extra-index-url</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>UV_EXTRA_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-sync--find-links"><a href="#uv-pip-sync--find-links"><code>--find-links</code></a>, <code>-f</code> <i>find-links</i></dt><dd><p>레지스트리 인덱스에서 찾은 배포판 외에 후보 배포판을 검색할 위치입니다.</p>
<p>경로인 경우 대상은 최상위 수준에 wheel 파일(<code>.whl</code>) 또는 소스 배포판(예: <code>.tar.gz</code> 또는 <code>.zip</code>) 형태의 패키지를 포함하는 디렉터리여야 합니다.</p>
<p>URL인 경우 페이지는 위에서 설명한 형식을 따르는 패키지 파일 링크의 단순 목록을 포함해야 합니다.</p>
<p><code>UV_FIND_LINKS</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-sync--group"><a href="#uv-pip-sync--group"><code>--group</code></a> <i>group</i></dt><dd><p><code>pylock.toml</code> 또는 <code>pyproject.toml</code>에서 지정한 의존성 그룹을 설치합니다.</p>
<p>경로를 지정하지 않으면 작업 디렉터리의 <code>pylock.toml</code> 또는 <code>pyproject.toml</code>을 사용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-pip-sync--help"><a href="#uv-pip-sync--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-pip-sync--index"><a href="#uv-pip-sync--index"><code>--index</code></a> <i>index</i></dt><dd><p>기본 인덱스에 더해 의존성을 해석할 때 사용할 인덱스입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--default-index</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--index</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p>상대 경로를 인덱스 이름과 구분하려면 Unix에서는 <code>./</code> 또는 <code>../</code>를, Windows에서는 <code>.\\</code>, <code>..\\</code>, <code>./</code> 또는 <code>../</code>를 사용할 수 있습니다.</p>
<p><code>UV_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-sync--index-strategy"><a href="#uv-pip-sync--index-strategy"><code>--index-strategy</code></a> <i>index-strategy</i></dt><dd><p>여러 인덱스 URL에 대해 해석할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 주어진 패키지를 사용할 수 있는 첫 번째 인덱스에서 멈추고, 해석을 그 첫 번째 인덱스에 있는 것으로 제한합니다(<code>first-index</code>). 이렇게 하면 공격자가 같은 이름의 악성 패키지를 다른 인덱스에 업로드하는 &quot;의존성 혼동(dependency confusion)&quot; 공격을 방지합니다.</p>
<p><code>UV_INDEX_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>first-index</code>:  주어진 패키지 이름에 일치하는 항목을 반환하는 첫 번째 인덱스의 결과만 사용합니다.</li>
<li><code>unsafe-first-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하되, 첫 번째 인덱스의 버전을 모두 소진한 뒤 다음 인덱스로 넘어갑니다.</li>
<li><code>unsafe-best-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하고 발견된 &quot;최선의&quot; 버전을 선호합니다. 패키지 버전이 여러 인덱스에 있으면 첫 번째 인덱스의 항목만 봅니다.</li>
</ul></dd><dt id="uv-pip-sync--index-url"><a href="#uv-pip-sync--index-url"><code>--index-url</code></a>, <code>-i</code> <i>index-url</i></dt><dd><p>(사용 중단: 대신 <code>--default-index</code>를 사용하세요) Python 패키지 인덱스의 URL입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--extra-index-url</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>UV_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-sync--keyring-provider"><a href="#uv-pip-sync--keyring-provider"><code>--keyring-provider</code></a> <i>keyring-provider</i></dt><dd><p>인덱스 URL 인증에 <code>keyring</code> 사용을 시도합니다.</p>
<p>현재는 <code>--keyring-provider subprocess</code>만 지원하며, 이는 uv가 <code>keyring</code> CLI를 사용하여 인증을 처리하도록 구성합니다.</p>
<p>기본값은 <code>disabled</code>입니다.</p>
<p><code>UV_KEYRING_PROVIDER</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disabled</code>:  자격 증명 조회에 keyring을 사용하지 않습니다.</li>
<li><code>subprocess</code>:  자격 증명 조회에 <code>keyring</code> 명령을 사용합니다.</li>
</ul></dd><dt id="uv-pip-sync--link-mode"><a href="#uv-pip-sync--link-mode"><code>--link-mode</code></a> <i>link-mode</i></dt><dd><p>전역 캐시에서 패키지를 설치할 때 사용할 방법입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>clone</code>(Copy-on-Write라고도 함)이고, Windows에서는 <code>hardlink</code>입니다.</p>
<p>경고: 심볼릭 링크 링크 모드는 캐시와 대상 환경을 긴밀하게 결합하므로 사용을 권장하지 않습니다. 예를 들어 캐시를 비우면(<code>uv cache clean</code>) 기반이 되는 소스 파일이 제거되어 설치된 모든 패키지가 깨집니다. 심볼릭 링크는 주의해서 사용하세요.</p>
<p><code>UV_LINK_MODE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>clone</code>:  소스의 패키지를 대상으로 클론(즉, copy-on-write)합니다.</li>
<li><code>copy</code>:  소스의 패키지를 대상으로 복사합니다.</li>
<li><code>hardlink</code>:  소스의 패키지를 대상으로 하드 링크합니다.</li>
<li><code>symlink</code>:  소스의 패키지를 대상으로 심볼릭 링크합니다.</li>
</ul></dd><dt id="uv-pip-sync--managed-python"><a href="#uv-pip-sync--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-pip-sync--no-allow-empty-requirements"><a href="#uv-pip-sync--no-allow-empty-requirements"><code>--no-allow-empty-requirements</code></a></dt><dt id="uv-pip-sync--no-binary"><a href="#uv-pip-sync--no-binary"><code>--no-binary</code></a> <i>no-binary</i></dt><dd><p>미리 빌드된 wheel을 설치하지 않습니다.</p>
<p>주어진 패키지는 소스에서 빌드되어 설치됩니다. 리졸버는 가능한 경우 패키지 메타데이터를 추출하기 위해 여전히 미리 빌드된 wheel을 사용합니다.</p>
<p>여러 패키지를 제공할 수 있습니다. <code>:all:</code>로 모든 패키지의 바이너리를 비활성화합니다. <code>:none:</code>으로 이전에 지정한 패키지를 지웁니다.</p>
</dd><dt id="uv-pip-sync--no-break-system-packages"><a href="#uv-pip-sync--no-break-system-packages"><code>--no-break-system-packages</code></a></dt><dt id="uv-pip-sync--no-build"><a href="#uv-pip-sync--no-build"><code>--no-build</code></a></dt><dd><p>소스 배포판을 빌드하지 않습니다.</p>
<p>활성화하면 uv는 이전에 빌드한 소스 배포판의 캐시된 wheel을 재사용하지만, 소스 배포판을 빌드해야 하는 작업은 오류와 함께 종료됩니다. uv는 편집 가능한 요구 사항을 여전히 빌드할 수 있으며, 해당 빌드 백엔드는 임의의 Python 코드를 실행할 수 있습니다.</p>
<p><code>--only-binary :all:</code>의 별칭입니다.</p>
</dd><dt id="uv-pip-sync--no-build-isolation"><a href="#uv-pip-sync--no-build-isolation"><code>--no-build-isolation</code></a></dt><dd><p>소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
<p><code>UV_NO_BUILD_ISOLATION</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-sync--no-cache"><a href="#uv-pip-sync--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-sync--no-index"><a href="#uv-pip-sync--no-index"><code>--no-index</code></a></dt><dd><p>레지스트리 인덱스(예: PyPI)를 무시하고, 대신 직접 URL 의존성과 <code>--find-links</code>로 제공한 의존성에 의존합니다.</p>
</dd><dt id="uv-pip-sync--no-managed-python"><a href="#uv-pip-sync--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-pip-sync--no-progress"><a href="#uv-pip-sync--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-pip-sync--no-python-downloads"><a href="#uv-pip-sync--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-pip-sync--no-sources"><a href="#uv-pip-sync--no-sources"><code>--no-sources</code></a></dt><dd><p>의존성을 해석할 때 <code>tool.uv.sources</code> 테이블을 무시합니다. 워크스페이스, Git, URL 또는 로컬 경로 소스를 사용하는 대신 표준을 준수하는 게시 가능한 패키지 메타데이터를 기준으로 잠그는 데 사용합니다.</p>
<p><code>UV_NO_SOURCES</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-sync--no-sources-package"><a href="#uv-pip-sync--no-sources-package"><code>--no-sources-package</code></a> <i>no-sources-package</i></dt><dd><p>지정한 패키지에 대해 <code>tool.uv.sources</code> 테이블의 소스를 사용하지 않습니다 [env: <code>UV_NO_SOURCES_PACKAGE</code>=]</p>
</dd><dt id="uv-pip-sync--no-verify-hashes"><a href="#uv-pip-sync--no-verify-hashes"><code>--no-verify-hashes</code></a></dt><dd><p>요구 사항 파일의 해시 검증을 비활성화합니다.</p>
<p>기본적으로 uv는 요구 사항 파일에 있는 해시를 검증하지만, 모든 요구 사항에 연결된 해시가 있을 것을 요구하지는 않습니다. 해시 검증을 강제하려면 <code>--require-hashes</code>를 사용하세요.</p>
<p><code>UV_NO_VERIFY_HASHES</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-sync--offline"><a href="#uv-pip-sync--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-pip-sync--only-binary"><a href="#uv-pip-sync--only-binary"><code>--only-binary</code></a> <i>only-binary</i></dt><dd><p>미리 빌드된 wheel만 사용하고, 소스 배포판을 빌드하지 않습니다.</p>
<p>활성화하면 uv는 이전에 빌드한 소스 배포판의 캐시된 wheel을 재사용하지만, 주어진 패키지의 소스 배포판을 빌드해야 하는 작업은 오류와 함께 종료됩니다. uv는 편집 가능한 요구 사항을 여전히 빌드할 수 있으며, 해당 빌드 백엔드는 임의의 Python 코드를 실행할 수 있습니다.</p>
<p>여러 패키지를 제공할 수 있습니다. <code>:all:</code>로 모든 패키지에 wheel을 요구합니다. <code>:none:</code>으로 이전에 지정한 패키지를 지웁니다.</p>
</dd><dt id="uv-pip-sync--output-format"><a href="#uv-pip-sync--output-format"><code>--output-format</code></a> <i>output-format</i></dt><dd><p>출력 형식을 선택합니다.</p>
<p>JSON 출력은 표준 출력에, 진단 메시지는 표준 오류에 씁니다. JSON 스키마는 실험적이며 경고 없이 변경될 수 있습니다.</p>
<p>[기본값: text]</p><p>가능한 값:</p>
<ul>
<li><code>text</code>:  결과를 사람이 읽을 수 있는 형식으로 표시합니다.</li>
<li><code>json</code>:  결과를 JSON 형식으로 표시합니다.</li>
</ul></dd><dt id="uv-pip-sync--prefix"><a href="#uv-pip-sync--prefix"><code>--prefix</code></a> <i>prefix</i></dt><dd><p>지정한 디렉터리에 가상 환경이 있는 것처럼, 그 아래의 <code>lib</code>, <code>bin</code> 및 기타 최상위 폴더에 패키지를 설치합니다.</p>
<p>일반적으로 다른 환경에 설치하려면 <code>--python</code>을 사용하는 것이 좋습니다. <code>--prefix</code>로 설치한 스크립트와 기타 아티팩트는 <code>--prefix</code> 디렉터리에 추가된 인터프리터가 아니라 설치를 수행한 인터프리터를 참조하므로 이식할 수 없게 되기 때문입니다.</p>
<p>다른 설치 작업과 달리 이 명령은 기존 Python 환경을 검색할 필요가 없으며, 패키지 해석에 사용할 Python 인터프리터만 검색합니다. 적합한 Python 인터프리터를 찾을 수 없으면 uv가 설치합니다. 이를 비활성화하려면 <code>--no-python-downloads</code>를 추가하세요.</p>
</dd><dt id="uv-pip-sync--project"><a href="#uv-pip-sync--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-sync--python"><a href="#uv-pip-sync--python"><code>--python</code></a>, <code>-p</code> <i>python</i></dt><dd><p>패키지를 설치할 Python 인터프리터입니다.</p>
<p>기본적으로 동기화에는 가상 환경이 필요합니다. 다른 Python의 경로를 제공할 수 있지만, 시스템 Python 설치본을 수정할 수 있으므로 지속적 통합(CI) 환경에서만 권장하며 주의해서 사용해야 합니다.</p>
<p>Python 검색과 지원되는 요청 형식에 대한 자세한 내용은 <a href="#uv-python">uv python</a>을 참고하세요.</p>
<p><code>UV_PYTHON</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-sync--python-platform"><a href="#uv-pip-sync--python-platform"><code>--python-platform</code></a> <i>python-platform</i></dt><dd><p>요구 사항을 설치할 대상 플랫폼입니다.</p>
<p><code>x86_64-unknown-linux-gnu</code> 또는 <code>aarch64-apple-darwin</code>처럼 대상 플랫폼을 CPU, 공급업체, 운영 체제 이름으로 설명하는 문자열인 &quot;타깃 트리플(target triple)&quot;로 나타냅니다.</p>
<p>macOS(Darwin)를 대상으로 할 때 기본 최소 버전은 <code>13.0</code>입니다. 다른 최소 버전(예: <code>14.0</code>)을 지정하려면 <code>MACOSX_DEPLOYMENT_TARGET</code>을 사용하세요.</p>
<p>iOS를 대상으로 할 때 기본 최소 버전은 <code>13.0</code>입니다. 다른 최소 버전(예: <code>14.0</code>)을 지정하려면 <code>IPHONEOS_DEPLOYMENT_TARGET</code>을 사용하세요.</p>
<p>Android를 대상으로 할 때 기본 최소 Android API 수준은 <code>24</code>입니다. 다른 최소 버전(예: <code>26</code>)을 지정하려면 <code>ANDROID_API_LEVEL</code>을 사용하세요.</p>
<p>경고: 지정하면 uv는 <em>대상</em> 플랫폼과 호환되는 wheel을 선택하므로, 설치된 배포판이 <em>현재</em> 플랫폼과 호환되지 않을 수 있습니다. 반대로 소스에서 빌드한 배포판은 <em>현재</em> 플랫폼용으로 빌드되므로 <em>대상</em> 플랫폼과 호환되지 않을 수 있습니다. <code>--python-platform</code> 옵션은 고급 사용 사례를 위한 것입니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>windows</code>:  Windows의 기본 타깃인 <code>x86_64-pc-windows-msvc</code>의 별칭입니다.</li>
<li><code>linux</code>:  Linux의 기본 타깃인 <code>x86_64-unknown-linux-gnu</code>의 별칭입니다.</li>
<li><code>macos</code>:  macOS의 기본 타깃인 <code>aarch64-apple-darwin</code>의 별칭입니다.</li>
<li><code>x86_64-pc-windows-msvc</code>:  64비트 x86 Windows 타깃입니다.</li>
<li><code>aarch64-pc-windows-msvc</code>:  ARM64 Windows 타깃입니다.</li>
<li><code>i686-pc-windows-msvc</code>:  32비트 x86 Windows 타깃입니다.</li>
<li><code>x86_64-unknown-linux-gnu</code>:  x86 Linux 타깃입니다. <code>x86_64-manylinux_2_28</code>과 동일합니다.</li>
<li><code>aarch64-apple-darwin</code>:  Apple Silicon 기기에서 볼 수 있는 ARM 기반 macOS 타깃입니다.</li>
<li><code>x86_64-apple-darwin</code>:  x86 macOS 타깃입니다.</li>
<li><code>aarch64-unknown-linux-gnu</code>:  ARM64 Linux 타깃입니다. <code>aarch64-manylinux_2_28</code>과 동일합니다.</li>
<li><code>aarch64-unknown-linux-musl</code>:  ARM64 Linux 타깃입니다.</li>
<li><code>x86_64-unknown-linux-musl</code>:  <code>x86_64</code> Linux 타깃입니다.</li>
<li><code>riscv64-unknown-linux</code>:  RISCV64 Linux 타깃입니다.</li>
<li><code>x86_64-manylinux2014</code>:  <code>manylinux2014</code> 플랫폼용 <code>x86_64</code> 타깃입니다. <code>x86_64-manylinux_2_17</code>과 동일합니다.</li>
<li><code>x86_64-manylinux_2_17</code>:  <code>manylinux_2_17</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_28</code>:  <code>manylinux_2_28</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_31</code>:  <code>manylinux_2_31</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_32</code>:  <code>manylinux_2_32</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_33</code>:  <code>manylinux_2_33</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_34</code>:  <code>manylinux_2_34</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_35</code>:  <code>manylinux_2_35</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_36</code>:  <code>manylinux_2_36</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_37</code>:  <code>manylinux_2_37</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_38</code>:  <code>manylinux_2_38</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_39</code>:  <code>manylinux_2_39</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_40</code>:  <code>manylinux_2_40</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>aarch64-manylinux2014</code>:  <code>manylinux2014</code> 플랫폼용 ARM64 타깃입니다. <code>aarch64-manylinux_2_17</code>과 동일합니다.</li>
<li><code>aarch64-manylinux_2_17</code>:  <code>manylinux_2_17</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_28</code>:  <code>manylinux_2_28</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_31</code>:  <code>manylinux_2_31</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_32</code>:  <code>manylinux_2_32</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_33</code>:  <code>manylinux_2_33</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_34</code>:  <code>manylinux_2_34</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_35</code>:  <code>manylinux_2_35</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_36</code>:  <code>manylinux_2_36</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_37</code>:  <code>manylinux_2_37</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_38</code>:  <code>manylinux_2_38</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_39</code>:  <code>manylinux_2_39</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_40</code>:  <code>manylinux_2_40</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-linux-android</code>:  ARM64 Android 타깃입니다.</li>
<li><code>x86_64-linux-android</code>:  <code>x86_64</code> Android 타깃입니다.</li>
<li><code>wasm32-pyodide2024</code>:  Pyodide 2024 플랫폼을 사용하는 wasm32 타깃입니다. Python 3.12와 함께 사용하기 위한 것입니다. <a href="https://pyodide.org/en/stable/development/abi/312.html">https://pyodide.org/en/stable/development/abi/312.html</a>을 참고하세요.</li>
<li><code>wasm32-pyodide2025</code>:  Pyodide 2025 플랫폼을 사용하는 wasm32 타깃입니다. Python 3.13과 함께 사용하기 위한 것입니다. <a href="https://pyodide.org/en/stable/development/abi/313.html">https://pyodide.org/en/stable/development/abi/313.html</a>을 참고하세요.</li>
<li><code>wasm32-pyemscripten_2026_0</code>:  <code>pyemscripten_2026_0</code> 플랫폼을 사용하는 wasm32 타깃입니다. Python 3.14와 함께 사용하기 위한 것입니다. <a href="https://pyodide.org/en/stable/development/abi/314.html">https://pyodide.org/en/stable/development/abi/314.html</a>을 참고하세요.</li>
<li><code>arm64-apple-ios</code>:  iOS 기기용 ARM64 타깃입니다.</li>
<li><code>arm64-apple-ios-simulator</code>:  iOS 시뮬레이터용 ARM64 타깃입니다.</li>
<li><code>x86_64-apple-ios-simulator</code>:  iOS 시뮬레이터용 <code>x86_64</code> 타깃입니다.</li>
</ul></dd><dt id="uv-pip-sync--python-version"><a href="#uv-pip-sync--python-version"><code>--python-version</code></a> <i>python-version</i></dt><dd><p>요구 사항이 지원해야 하는 최소 Python 버전입니다(예: <code>3.7</code> 또는 <code>3.7.9</code>).</p>
<p>패치 버전을 생략하면 최소 패치 버전으로 가정합니다. 예를 들어 <code>3.7</code>은 <code>3.7.0</code>으로 매핑됩니다.</p>
</dd><dt id="uv-pip-sync--quiet"><a href="#uv-pip-sync--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-pip-sync--refresh"><a href="#uv-pip-sync--refresh"><code>--refresh</code></a></dt><dd><p>캐시된 모든 데이터를 새로 고칩니다.</p>
</dd><dt id="uv-pip-sync--refresh-package"><a href="#uv-pip-sync--refresh-package"><code>--refresh-package</code></a> <i>refresh-package</i></dt><dd><p>특정 패키지의 캐시된 데이터를 새로 고칩니다.</p>
</dd><dt id="uv-pip-sync--reinstall"><a href="#uv-pip-sync--reinstall"><code>--reinstall</code></a>, <code>--force-reinstall</code></dt><dd><p>이미 설치되어 있는지와 관계없이 모든 패키지를 다시 설치합니다. <code>--refresh</code>를 함께 적용합니다.</p>
</dd><dt id="uv-pip-sync--reinstall-package"><a href="#uv-pip-sync--reinstall-package"><code>--reinstall-package</code></a> <i>reinstall-package</i></dt><dd><p>이미 설치되어 있는지와 관계없이 특정 패키지를 다시 설치합니다. <code>--refresh-package</code>를 함께 적용합니다.</p>
</dd><dt id="uv-pip-sync--require-build-hashes"><a href="#uv-pip-sync--require-build-hashes"><code>--require-build-hashes</code></a></dt><dd><p>모든 빌드 의존성에 해시를 요구합니다.</p>
<p>해시가 포함된 요구 사항은 <code>--build-constraint</code>에 전달하는 파일로 제공하세요. 런타임 의존성에는 해시를 요구하지 않습니다. 런타임 의존성에는 <code>--require-hashes</code>를 사용하세요.</p>
<p>번들로 포함된 <code>uv_build</code> 백엔드는 uv 실행 파일의 일부이므로 uv가 이를 사용할 때는 해시가 필요하지 않습니다. 빌드 격리를 비활성화하면 빌드 의존성이 이미 설치되어 있어야 하며 그 해시는 확인하지 않습니다.</p>
</dd><dt id="uv-pip-sync--require-hashes"><a href="#uv-pip-sync--require-hashes"><code>--require-hashes</code></a></dt><dd><p>각 요구 사항에 일치하는 해시를 요구합니다.</p>
<p>기본적으로 uv는 요구 사항 파일에 있는 해시를 검증하지만, 모든 요구 사항에 연결된 해시가 있을 것을 요구하지는 않습니다.</p>
<p><code>--require-hashes</code>를 활성화하면 <em>모든</em> 요구 사항에 해시 또는 해시 집합이 포함되어야 하며, <em>모든</em> 요구 사항을 정확한 버전(예: <code>==1.0.0</code>)으로 고정하거나 직접 URL로 지정해야 합니다.</p>
<p>모든 빌드 의존성에 해시를 요구하려면 <code>--require-build-hashes</code>를 사용하세요.</p>
<p>해시 확인 모드에는 다음과 같은 여러 추가 제약이 있습니다.</p>
<ul>
<li>Git 의존성은 지원하지 않습니다. - 편집 가능한 설치는 지원하지 않습니다. - 로컬 의존성은 디렉터리가 아니라 특정 wheel(<code>.whl</code>) 또는 소스 아카이브(<code>.zip</code>, <code>.tar.gz</code>)를 가리키는 경우가 아니면 지원하지 않습니다.</li>
</ul>
<p><code>UV_REQUIRE_HASHES</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-sync--strict"><a href="#uv-pip-sync--strict"><code>--strict</code></a></dt><dd><p>설치를 완료한 뒤 Python 환경의 유효성을 검사하여 누락된 의존성이 있는 패키지나 기타 문제를 감지합니다.</p>
</dd><dt id="uv-pip-sync--system"><a href="#uv-pip-sync--system"><code>--system</code></a></dt><dd><p>패키지를 시스템 Python 환경에 설치합니다 [env: UV_PIP_SYSTEM_PYTHON=]</p>
<p>기본적으로 uv는 현재 작업 디렉터리 또는 상위 디렉터리의 가상 환경에 설치합니다. <code>--system</code> 옵션은 대신 시스템 <code>PATH</code>에서 찾은 첫 번째 Python을 사용하도록 uv에 지시합니다.</p>
<p>경고: <code>--system</code>은 지속적 통합(CI) 환경에서 사용하기 위한 것이며, 시스템 Python 설치본을 수정할 수 있으므로 주의해서 사용해야 합니다.</p>
</dd><dt id="uv-pip-sync--system-certs"><a href="#uv-pip-sync--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-pip-sync--target"><a href="#uv-pip-sync--target"><code>--target</code></a>, <code>-t</code> <i>target</i></dt><dd><p>패키지를 가상 환경이나 시스템 Python 환경이 아니라 지정한 디렉터리에 설치합니다. 패키지는 디렉터리의 최상위 수준에 설치됩니다.</p>
<p>다른 설치 작업과 달리 이 명령은 기존 Python 환경을 검색할 필요가 없으며, 패키지 해석에 사용할 Python 인터프리터만 검색합니다. 적합한 Python 인터프리터를 찾을 수 없으면 uv가 설치합니다. 이를 비활성화하려면 <code>--no-python-downloads</code>를 추가하세요.</p>
</dd><dt id="uv-pip-sync--tls-ca-store"><a href="#uv-pip-sync--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-pip-sync--torch-backend"><a href="#uv-pip-sync--torch-backend"><code>--torch-backend</code></a> <i>torch-backend</i></dt><dd><p>PyTorch 생태계의 패키지를 가져올 때 사용할 백엔드입니다(예: <code>cpu</code>, <code>cu126</code> 또는 <code>auto</code>).</p>
<p>설정하면 uv는 PyTorch 생태계의 패키지에 대해 구성된 인덱스 URL을 무시하고 대신 정의된 백엔드를 사용합니다.</p>
<p>예를 들어 <code>cpu</code>로 설정하면 uv는 CPU 전용 PyTorch 인덱스를 사용하고, <code>cu126</code>으로 설정하면 CUDA 12.6용 PyTorch 인덱스를 사용합니다.</p>
<p><code>auto</code> 모드는 현재 설치된 CUDA 드라이버를 기준으로 적절한 PyTorch 인덱스를 감지하려고 시도합니다.</p>
<p>이 옵션은 미리 보기 상태이며 향후 어떤 릴리스에서든 변경될 수 있습니다.</p>
<p><code>UV_TORCH_BACKEND</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>auto</code>:  운영 체제와 CUDA 드라이버 버전을 기준으로 적절한 PyTorch 인덱스를 선택합니다.</li>
<li><code>cpu</code>:  CPU 전용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu132</code>:  CUDA 13.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu130</code>:  CUDA 13.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu129</code>:  CUDA 12.9용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu128</code>:  CUDA 12.8용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu126</code>:  CUDA 12.6용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu125</code>:  CUDA 12.5용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu124</code>:  CUDA 12.4용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu123</code>:  CUDA 12.3용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu122</code>:  CUDA 12.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu121</code>:  CUDA 12.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu120</code>:  CUDA 12.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu118</code>:  CUDA 11.8용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu117</code>:  CUDA 11.7용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu116</code>:  CUDA 11.6용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu115</code>:  CUDA 11.5용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu114</code>:  CUDA 11.4용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu113</code>:  CUDA 11.3용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu112</code>:  CUDA 11.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu111</code>:  CUDA 11.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu110</code>:  CUDA 11.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu102</code>:  CUDA 10.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu101</code>:  CUDA 10.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu100</code>:  CUDA 10.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu92</code>:  CUDA 9.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu91</code>:  CUDA 9.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu90</code>:  CUDA 9.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu80</code>:  CUDA 8.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm7.2</code>:  ROCm 7.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm7.1</code>:  ROCm 7.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm7.0</code>:  ROCm 7.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm6.4</code>:  ROCm 6.4용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm6.3</code>:  ROCm 6.3용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm6.2.4</code>:  ROCm 6.2.4용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm6.2</code>:  ROCm 6.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm6.1</code>:  ROCm 6.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm6.0</code>:  ROCm 6.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.7</code>:  ROCm 5.7용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.6</code>:  ROCm 5.6용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.5</code>:  ROCm 5.5용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.4.2</code>:  ROCm 5.4.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.4</code>:  ROCm 5.4용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.3</code>:  ROCm 5.3용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.2</code>:  ROCm 5.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.1.1</code>:  ROCm 5.1.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm4.2</code>:  ROCm 4.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm4.1</code>:  ROCm 4.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm4.0.1</code>:  ROCm 4.0.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>xpu</code>:  Intel XPU용 PyTorch 인덱스를 사용합니다.</li>
</ul></dd><dt id="uv-pip-sync--verbose"><a href="#uv-pip-sync--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

### uv pip install

환경에 패키지를 설치합니다.

<h3 class="cli-reference">사용법</h3>

```
uv pip install [OPTIONS] <PACKAGE|--requirements <REQUIREMENTS>|--editable <EDITABLE>|--group <GROUP>>
```

<h3 class="cli-reference">인수</h3>

<dl class="cli-reference"><dt id="uv-pip-install--package"><a href="#uv-pip-install--package"><code>PACKAGE</code></a></dt><dd><p>나열한 모든 패키지를 설치합니다.</p>
<p>패키지의 순서는 해석 중에 우선순위를 결정하는 데 사용됩니다.</p>
</dd></dl>

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-pip-install--all-extras"><a href="#uv-pip-install--all-extras"><code>--all-extras</code></a></dt><dd><p>모든 선택적 의존성을 포함합니다.</p>
<p><code>pylock.toml</code>, <code>pyproject.toml</code>, <code>setup.py</code>, <code>setup.cfg</code> 소스에만 적용됩니다.</p>
</dd><dt id="uv-pip-install--allow-insecure-host"><a href="#uv-pip-install--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-install--break-system-packages"><a href="#uv-pip-install--break-system-packages"><code>--break-system-packages</code></a></dt><dd><p>uv가 <code>EXTERNALLY-MANAGED</code> Python 설치본을 수정하도록 허용합니다.</p>
<p>경고: <code>--break-system-packages</code>는 지속적 통합(CI) 환경에서 <code>apt</code> 같은 외부 패키지 관리자가 관리하는 Python 설치본에 설치할 때 사용하기 위한 것입니다. 그러한 Python 설치본은 다른 패키지 관리자(uv나 <code>pip</code> 등)에 의한 수정을 명시적으로 권장하지 않으므로 주의해서 사용해야 합니다.</p>
<p><code>UV_BREAK_SYSTEM_PACKAGES</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-install--build-constraints"><a href="#uv-pip-install--build-constraints"><code>--build-constraints</code></a>, <code>--build-constraint</code>, <code>-b</code> <i>build-constraints</i></dt><dd><p>소스 배포판을 빌드할 때 주어진 요구 사항 파일을 사용하여 빌드 의존성을 제한합니다 [env: <code>UV_BUILD_CONSTRAINT</code>=]</p>
<p>제약 조건 파일은 설치되는 요구 사항의 <em>버전</em>만 제어하는 <code>requirements.txt</code> 형태의 파일입니다. 그러나 제약 조건 파일에 패키지를 포함해도 그 패키지의 설치가 유발되지는 <em>않습니다</em>.</p>
</dd><dt id="uv-pip-install--cache-dir"><a href="#uv-pip-install--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-install--cert"><a href="#uv-pip-install--cert"><code>--cert</code></a> <i>file</i></dt><dd><p>PEM으로 인코딩된 CA 인증서 번들의 경로입니다.</p>
<p>지정하면 기본 인증서 소스를 재정의합니다.</p>
</dd><dt id="uv-pip-install--check"><a href="#uv-pip-install--check"><code>--check</code></a></dt><dd><p>환경을 수정하지 않고 요구 사항을 충족하는지 확인합니다.</p>
<p>필요한 변경 사항을 해석하여 보고하고, 변경이 필요하면 코드 1로 종료합니다.</p>
</dd><dt id="uv-pip-install--color"><a href="#uv-pip-install--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-pip-install--compile-bytecode"><a href="#uv-pip-install--compile-bytecode"><code>--compile-bytecode</code></a>, <code>--compile</code></dt><dd><p>설치 후 Python 파일을 바이트코드로 컴파일합니다.</p>
<p>기본적으로 uv는 Python(<code>.py</code>) 파일을 바이트코드(<code>__pycache__/*.pyc</code>)로 컴파일하지 않으며, 대신 모듈을 처음 임포트할 때 지연 방식으로 컴파일이 수행됩니다. CLI 애플리케이션이나 Docker 컨테이너처럼 시작 시간이 중요한 사용 사례에서는 이 옵션을 활성화하여 설치 시간이 길어지는 대신 시작 시간을 줄일 수 있습니다.</p>
<p>활성화하면 설치 작업(예: <code>uv pip install</code>)은 설치되거나 다시 설치된 Python 파일을 컴파일합니다. 동기화 작업을 수행하는 명령(예: <code>uv sync</code> 또는 <code>uv run</code>)은 수정되지 않는 패키지를 포함하여 site-packages 디렉터리 전체를 처리합니다.</p>
<p><code>UV_COMPILE_BYTECODE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-install--config-file"><a href="#uv-pip-install--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-install--config-setting"><a href="#uv-pip-install--config-setting"><code>--config-setting</code></a>, <code>--config-settings</code>, <code>-C</code> <i>config-setting</i></dt><dd><p>PEP 517 빌드 백엔드에 전달할 설정으로, <code>KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-pip-install--config-settings-package"><a href="#uv-pip-install--config-settings-package"><code>--config-settings-package</code></a>, <code>--config-settings-package</code> <i>config-settings-package</i></dt><dd><p>특정 패키지의 PEP 517 빌드 백엔드에 전달할 설정으로, <code>PACKAGE:KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-pip-install--constraints"><a href="#uv-pip-install--constraints"><code>--constraints</code></a>, <code>--constraint</code>, <code>-c</code> <i>constraints</i></dt><dd><p>주어진 요구 사항 파일을 사용하여 버전을 제한합니다 [env: <code>UV_CONSTRAINT</code>=]</p>
<p>제약 조건 파일은 설치되는 요구 사항의 <em>버전</em>만 제어하는 <code>requirements.txt</code> 형태의 파일입니다. 그러나 제약 조건 파일에 패키지를 포함해도 그 패키지의 설치가 유발되지는 <em>않습니다</em>.</p>
<p>pip의 <code>--constraint</code> 옵션과 동일합니다.</p>
</dd><dt id="uv-pip-install--default-index"><a href="#uv-pip-install--default-index"><code>--default-index</code></a> <i>default-index</i></dt><dd><p>기본 패키지 인덱스입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--index</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p><code>UV_DEFAULT_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-install--directory"><a href="#uv-pip-install--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-install--dry-run"><a href="#uv-pip-install--dry-run"><code>--dry-run</code></a></dt><dd><p>모의 실행을 수행합니다. 즉, 실제로 아무것도 설치하지 않고 의존성을 해석하여 결과 계획을 출력합니다.</p>
</dd><dt id="uv-pip-install--editable"><a href="#uv-pip-install--editable"><code>--editable</code></a>, <code>-e</code> <i>editable</i></dt><dd><p>제공한 로컬 파일 경로를 기반으로 편집 가능한 패키지를 설치합니다.</p>
</dd><dt id="uv-pip-install--exact"><a href="#uv-pip-install--exact"><code>--exact</code></a></dt><dd><p>불필요한 패키지를 제거하는 정확한 동기화를 수행합니다.</p>
<p>기본적으로 설치는 요구 사항을 충족하는 데 필요한 최소한의 변경만 수행합니다. 활성화하면 uv는 요구 사항에 포함되지 않은 패키지를 제거하여 환경이 요구 사항과 정확히 일치하도록 업데이트합니다.</p>
</dd><dt id="uv-pip-install--exclude-newer"><a href="#uv-pip-install--exclude-newer"><code>--exclude-newer</code></a> <i>exclude-newer</i></dt><dd><p>후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p>날짜는 패키지 버전의 릴리스 날짜가 아니라 각 개별 배포 아티팩트의 업로드 시각(즉, 각 파일이 패키지 인덱스에 업로드된 시각)과 비교합니다.</p>
<p>RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)을 받습니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p><code>exclude-newer</code>를 비활성화하려면 <code>false</code>를 사용하세요.</p>
<p><code>UV_EXCLUDE_NEWER</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-install--exclude-newer-package"><a href="#uv-pip-install--exclude-newer-package"><code>--exclude-newer-package</code></a> <i>exclude-newer-package</i></dt><dd><p>특정 패키지에 대해 후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p><code>PACKAGE=DATE</code> 형식의 패키지와 날짜 쌍을 받습니다. 여기서 <code>DATE</code>는 RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)입니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-pip-install--excludes"><a href="#uv-pip-install--excludes"><code>--excludes</code></a>, <code>--exclude</code> <i>excludes</i></dt><dd><p>주어진 요구 사항 파일을 사용하여 패키지를 해석에서 제외합니다 [env: <code>UV_EXCLUDE</code>=]</p>
<p>제외 파일은 해석에서 제외할 패키지를 지정하는 <code>requirements.txt</code> 형태의 파일입니다. 패키지를 제외하면 의존성 목록에서 완전히 생략되고, 해석 단계에서 그 패키지의 의존성도 무시됩니다. 제외는 무조건적이므로 요구 사항 지정자와 마커는 무시됩니다. 제공한 파일에 나열된 모든 패키지는 해석된 모든 환경에서 생략됩니다.</p>
</dd><dt id="uv-pip-install--extra"><a href="#uv-pip-install--extra"><code>--extra</code></a> <i>extra</i></dt><dd><p>지정한 extra 이름의 선택적 의존성을 포함합니다. 두 번 이상 지정할 수 있습니다.</p>
<p><code>pylock.toml</code>, <code>pyproject.toml</code>, <code>setup.py</code>, <code>setup.cfg</code> 소스에만 적용됩니다.</p>
</dd><dt id="uv-pip-install--extra-index-url"><a href="#uv-pip-install--extra-index-url"><code>--extra-index-url</code></a> <i>extra-index-url</i></dt><dd><p>(사용 중단: 대신 <code>--index</code>를 사용하세요) <code>--index-url</code>에 더해 사용할 추가 패키지 인덱스 URL입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--index-url</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--extra-index-url</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>UV_EXTRA_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-install--find-links"><a href="#uv-pip-install--find-links"><code>--find-links</code></a>, <code>-f</code> <i>find-links</i></dt><dd><p>레지스트리 인덱스에서 찾은 배포판 외에 후보 배포판을 검색할 위치입니다.</p>
<p>경로인 경우 대상은 최상위 수준에 wheel 파일(<code>.whl</code>) 또는 소스 배포판(예: <code>.tar.gz</code> 또는 <code>.zip</code>) 형태의 패키지를 포함하는 디렉터리여야 합니다.</p>
<p>URL인 경우 페이지는 위에서 설명한 형식을 따르는 패키지 파일 링크의 단순 목록을 포함해야 합니다.</p>
<p><code>UV_FIND_LINKS</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-install--fork-strategy"><a href="#uv-pip-install--fork-strategy"><code>--fork-strategy</code></a> <i>fork-strategy</i></dt><dd><p>Python 버전과 플랫폼에 걸쳐 주어진 패키지의 여러 버전을 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 지원되는 각 Python 버전(<code>requires-python</code>)에 대해 각 패키지의 최신 버전을 선택하도록 최적화하면서, 플랫폼에 걸쳐 선택되는 버전의 수를 최소화합니다.</p>
<p><code>fewest</code>에서는 uv가 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환되는 이전 버전을 선호하여 각 패키지에 대해 선택되는 버전의 수를 최소화합니다.</p>
<p><code>UV_FORK_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>fewest</code>:  각 패키지에 대해 가장 적은 수의 버전을 선택하도록 최적화합니다. 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환된다면 이전 버전을 선호할 수 있습니다.</li>
<li><code>requires-python</code>:  지원되는 각 Python 버전에 대해 각 패키지의 지원되는 최신 버전을 선택하도록 최적화합니다.</li>
</ul></dd><dt id="uv-pip-install--group"><a href="#uv-pip-install--group"><code>--group</code></a> <i>group</i></dt><dd><p><code>pylock.toml</code> 또는 <code>pyproject.toml</code>에서 지정한 의존성 그룹을 설치합니다.</p>
<p>경로를 지정하지 않으면 작업 디렉터리의 <code>pylock.toml</code> 또는 <code>pyproject.toml</code>을 사용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-pip-install--help"><a href="#uv-pip-install--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-pip-install--index"><a href="#uv-pip-install--index"><code>--index</code></a> <i>index</i></dt><dd><p>기본 인덱스에 더해 의존성을 해석할 때 사용할 인덱스입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--default-index</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--index</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p>상대 경로를 인덱스 이름과 구분하려면 Unix에서는 <code>./</code> 또는 <code>../</code>를, Windows에서는 <code>.\\</code>, <code>..\\</code>, <code>./</code> 또는 <code>../</code>를 사용할 수 있습니다.</p>
<p><code>UV_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-install--index-strategy"><a href="#uv-pip-install--index-strategy"><code>--index-strategy</code></a> <i>index-strategy</i></dt><dd><p>여러 인덱스 URL에 대해 해석할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 주어진 패키지를 사용할 수 있는 첫 번째 인덱스에서 멈추고, 해석을 그 첫 번째 인덱스에 있는 것으로 제한합니다(<code>first-index</code>). 이렇게 하면 공격자가 같은 이름의 악성 패키지를 다른 인덱스에 업로드하는 &quot;의존성 혼동(dependency confusion)&quot; 공격을 방지합니다.</p>
<p><code>UV_INDEX_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>first-index</code>:  주어진 패키지 이름에 일치하는 항목을 반환하는 첫 번째 인덱스의 결과만 사용합니다.</li>
<li><code>unsafe-first-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하되, 첫 번째 인덱스의 버전을 모두 소진한 뒤 다음 인덱스로 넘어갑니다.</li>
<li><code>unsafe-best-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하고 발견된 &quot;최선의&quot; 버전을 선호합니다. 패키지 버전이 여러 인덱스에 있으면 첫 번째 인덱스의 항목만 봅니다.</li>
</ul></dd><dt id="uv-pip-install--index-url"><a href="#uv-pip-install--index-url"><code>--index-url</code></a>, <code>-i</code> <i>index-url</i></dt><dd><p>(사용 중단: 대신 <code>--default-index</code>를 사용하세요) Python 패키지 인덱스의 URL입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--extra-index-url</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>UV_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-install--keyring-provider"><a href="#uv-pip-install--keyring-provider"><code>--keyring-provider</code></a> <i>keyring-provider</i></dt><dd><p>인덱스 URL 인증에 <code>keyring</code> 사용을 시도합니다.</p>
<p>현재는 <code>--keyring-provider subprocess</code>만 지원하며, 이는 uv가 <code>keyring</code> CLI를 사용하여 인증을 처리하도록 구성합니다.</p>
<p>기본값은 <code>disabled</code>입니다.</p>
<p><code>UV_KEYRING_PROVIDER</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disabled</code>:  자격 증명 조회에 keyring을 사용하지 않습니다.</li>
<li><code>subprocess</code>:  자격 증명 조회에 <code>keyring</code> 명령을 사용합니다.</li>
</ul></dd><dt id="uv-pip-install--link-mode"><a href="#uv-pip-install--link-mode"><code>--link-mode</code></a> <i>link-mode</i></dt><dd><p>전역 캐시에서 패키지를 설치할 때 사용할 방법입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>clone</code>(Copy-on-Write라고도 함)이고, Windows에서는 <code>hardlink</code>입니다.</p>
<p>경고: 심볼릭 링크 링크 모드는 캐시와 대상 환경을 긴밀하게 결합하므로 사용을 권장하지 않습니다. 예를 들어 캐시를 비우면(<code>uv cache clean</code>) 기반이 되는 소스 파일이 제거되어 설치된 모든 패키지가 깨집니다. 심볼릭 링크는 주의해서 사용하세요.</p>
<p><code>UV_LINK_MODE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>clone</code>:  소스의 패키지를 대상으로 클론(즉, copy-on-write)합니다.</li>
<li><code>copy</code>:  소스의 패키지를 대상으로 복사합니다.</li>
<li><code>hardlink</code>:  소스의 패키지를 대상으로 하드 링크합니다.</li>
<li><code>symlink</code>:  소스의 패키지를 대상으로 심볼릭 링크합니다.</li>
</ul></dd><dt id="uv-pip-install--managed-python"><a href="#uv-pip-install--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-pip-install--no-binary"><a href="#uv-pip-install--no-binary"><code>--no-binary</code></a> <i>no-binary</i></dt><dd><p>미리 빌드된 wheel을 설치하지 않습니다.</p>
<p>주어진 패키지는 소스에서 빌드되어 설치됩니다. 리졸버는 가능한 경우 패키지 메타데이터를 추출하기 위해 여전히 미리 빌드된 wheel을 사용합니다.</p>
<p>여러 패키지를 제공할 수 있습니다. <code>:all:</code>로 모든 패키지의 바이너리를 비활성화합니다. <code>:none:</code>으로 이전에 지정한 패키지를 지웁니다.</p>
</dd><dt id="uv-pip-install--no-break-system-packages"><a href="#uv-pip-install--no-break-system-packages"><code>--no-break-system-packages</code></a></dt><dt id="uv-pip-install--no-build"><a href="#uv-pip-install--no-build"><code>--no-build</code></a></dt><dd><p>소스 배포판을 빌드하지 않습니다.</p>
<p>활성화하면 uv는 이전에 빌드한 소스 배포판의 캐시된 wheel을 재사용하지만, 소스 배포판을 빌드해야 하는 작업은 오류와 함께 종료됩니다. uv는 편집 가능한 요구 사항을 여전히 빌드할 수 있으며, 해당 빌드 백엔드는 임의의 Python 코드를 실행할 수 있습니다.</p>
<p><code>--only-binary :all:</code>의 별칭입니다.</p>
</dd><dt id="uv-pip-install--no-build-isolation"><a href="#uv-pip-install--no-build-isolation"><code>--no-build-isolation</code></a></dt><dd><p>소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
<p><code>UV_NO_BUILD_ISOLATION</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-install--no-build-isolation-package"><a href="#uv-pip-install--no-build-isolation-package"><code>--no-build-isolation-package</code></a> <i>no-build-isolation-package</i></dt><dd><p>특정 패키지의 소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 해당 패키지의 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
</dd><dt id="uv-pip-install--no-cache"><a href="#uv-pip-install--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-install--no-config"><a href="#uv-pip-install--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-install--no-deps"><a href="#uv-pip-install--no-deps"><code>--no-deps</code></a></dt><dd><p>패키지 의존성을 무시하고, 대신 명령줄이나 요구 사항 파일에 명시적으로 나열한 패키지만 설치합니다.</p>
</dd><dt id="uv-pip-install--no-editable"><a href="#uv-pip-install--no-editable"><code>--no-editable</code></a></dt><dd><p>모든 편집 가능한 의존성을 편집 불가능한 형태로 설치합니다 [env: UV_NO_EDITABLE=]</p>
</dd><dt id="uv-pip-install--no-editable-package"><a href="#uv-pip-install--no-editable-package"><code>--no-editable-package</code></a> <i>no-editable-package</i></dt><dd><p>지정한 편집 가능한 패키지를 편집 불가능한 형태로 설치합니다.</p>
</dd><dt id="uv-pip-install--no-index"><a href="#uv-pip-install--no-index"><code>--no-index</code></a></dt><dd><p>레지스트리 인덱스(예: PyPI)를 무시하고, 대신 직접 URL 의존성과 <code>--find-links</code>로 제공한 의존성에 의존합니다.</p>
</dd><dt id="uv-pip-install--no-managed-python"><a href="#uv-pip-install--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-pip-install--no-progress"><a href="#uv-pip-install--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-pip-install--no-python-downloads"><a href="#uv-pip-install--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-pip-install--no-sources"><a href="#uv-pip-install--no-sources"><code>--no-sources</code></a></dt><dd><p>의존성을 해석할 때 <code>tool.uv.sources</code> 테이블을 무시합니다. 워크스페이스, Git, URL 또는 로컬 경로 소스를 사용하는 대신 표준을 준수하는 게시 가능한 패키지 메타데이터를 기준으로 잠그는 데 사용합니다.</p>
<p><code>UV_NO_SOURCES</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-install--no-sources-package"><a href="#uv-pip-install--no-sources-package"><code>--no-sources-package</code></a> <i>no-sources-package</i></dt><dd><p>지정한 패키지에 대해 <code>tool.uv.sources</code> 테이블의 소스를 사용하지 않습니다 [env: <code>UV_NO_SOURCES_PACKAGE</code>=]</p>
</dd><dt id="uv-pip-install--no-verify-hashes"><a href="#uv-pip-install--no-verify-hashes"><code>--no-verify-hashes</code></a></dt><dd><p>요구 사항 파일의 해시 검증을 비활성화합니다.</p>
<p>기본적으로 uv는 요구 사항 파일에 있는 해시를 검증하지만, 모든 요구 사항에 연결된 해시가 있을 것을 요구하지는 않습니다. 해시 검증을 강제하려면 <code>--require-hashes</code>를 사용하세요.</p>
<p><code>UV_NO_VERIFY_HASHES</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-install--offline"><a href="#uv-pip-install--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-pip-install--only-binary"><a href="#uv-pip-install--only-binary"><code>--only-binary</code></a> <i>only-binary</i></dt><dd><p>미리 빌드된 wheel만 사용하고, 소스 배포판을 빌드하지 않습니다.</p>
<p>활성화하면 uv는 이전에 빌드한 소스 배포판의 캐시된 wheel을 재사용하지만, 주어진 패키지의 소스 배포판을 빌드해야 하는 작업은 오류와 함께 종료됩니다. uv는 편집 가능한 요구 사항을 여전히 빌드할 수 있으며, 해당 빌드 백엔드는 임의의 Python 코드를 실행할 수 있습니다.</p>
<p>여러 패키지를 제공할 수 있습니다. <code>:all:</code>로 모든 패키지에 wheel을 요구합니다. <code>:none:</code>으로 이전에 지정한 패키지를 지웁니다.</p>
</dd><dt id="uv-pip-install--output-format"><a href="#uv-pip-install--output-format"><code>--output-format</code></a> <i>output-format</i></dt><dd><p>출력 형식을 선택합니다.</p>
<p>JSON 출력은 표준 출력에, 진단 메시지는 표준 오류에 씁니다. JSON 스키마는 실험적이며 경고 없이 변경될 수 있습니다.</p>
<p>[기본값: text]</p><p>가능한 값:</p>
<ul>
<li><code>text</code>:  결과를 사람이 읽을 수 있는 형식으로 표시합니다.</li>
<li><code>json</code>:  결과를 JSON 형식으로 표시합니다.</li>
</ul></dd><dt id="uv-pip-install--overrides"><a href="#uv-pip-install--overrides"><code>--overrides</code></a>, <code>--override</code> <i>overrides</i></dt><dd><p>주어진 요구 사항 파일을 사용하여 버전을 재정의합니다 [env: <code>UV_OVERRIDE</code>=]</p>
<p>재정의 파일은 구성 패키지가 선언한 요구 사항과 관계없이, 그리고 잘못된 해석으로 간주될지와 관계없이 요구 사항의 특정 버전을 강제로 설치하는 <code>requirements.txt</code> 형태의 파일입니다.</p>
<p>제약 조건은 구성 패키지의 요구 사항과 결합된다는 점에서 <em>추가적</em>인 반면, 재정의는 구성 패키지의 요구 사항을 완전히 대체한다는 점에서 <em>절대적</em>입니다.</p>
</dd><dt id="uv-pip-install--prefix"><a href="#uv-pip-install--prefix"><code>--prefix</code></a> <i>prefix</i></dt><dd><p>지정한 디렉터리에 가상 환경이 있는 것처럼, 그 아래의 <code>lib</code>, <code>bin</code> 및 기타 최상위 폴더에 패키지를 설치합니다.</p>
<p>일반적으로 다른 환경에 설치하려면 <code>--python</code>을 사용하는 것이 좋습니다. <code>--prefix</code>로 설치한 스크립트와 기타 아티팩트는 <code>--prefix</code> 디렉터리에 추가된 인터프리터가 아니라 설치를 수행한 인터프리터를 참조하므로 이식할 수 없게 되기 때문입니다.</p>
<p>다른 설치 작업과 달리 이 명령은 기존 Python 환경을 검색할 필요가 없으며, 패키지 해석에 사용할 Python 인터프리터만 검색합니다. 적합한 Python 인터프리터를 찾을 수 없으면 uv가 설치합니다. 이를 비활성화하려면 <code>--no-python-downloads</code>를 추가하세요.</p>
</dd><dt id="uv-pip-install--prerelease"><a href="#uv-pip-install--prerelease"><code>--prerelease</code></a> <i>prerelease</i></dt><dd><p>사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 안정 버전 후보를 선호하며, 활성 제약 조건을 충족하는 모든 안정 버전 후보가 거부된 뒤에만 사전 릴리스로 대체합니다(<code>if-necessary</code>).</p>
<p><code>UV_PRERELEASE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disallow</code>:  모든 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>allow</code>:  모든 사전 릴리스 버전을 허용합니다.</li>
<li><code>if-necessary</code>:  안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다.</li>
<li><code>explicit</code>:  명시적인 사전 릴리스 지정자가 있는 직접 관리하는(first-party) 패키지에 대해 안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다. 다른 모든 패키지에는 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>if-necessary-or-explicit</code>:  <code>if-necessary</code>의 사용 중단된 별칭입니다.</li>
</ul></dd><dt id="uv-pip-install--prerelease-package"><a href="#uv-pip-install--prerelease-package"><code>--prerelease-package</code></a> <i>prerelease-package</i></dt><dd><p>특정 패키지의 사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p><code>PACKAGE=MODE</code> 형식의 패키지와 모드 쌍을 받습니다. 여기서 <code>MODE</code>는 <code>--prerelease</code>가 받는 모든 값입니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-pip-install--project"><a href="#uv-pip-install--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-install--python"><a href="#uv-pip-install--python"><code>--python</code></a>, <code>-p</code> <i>python</i></dt><dd><p>패키지를 설치할 Python 인터프리터입니다.</p>
<p>기본적으로 설치에는 가상 환경이 필요합니다. 다른 Python의 경로를 제공할 수 있지만, 시스템 Python 설치본을 수정할 수 있으므로 지속적 통합(CI) 환경에서만 권장하며 주의해서 사용해야 합니다.</p>
<p>Python 검색과 지원되는 요청 형식에 대한 자세한 내용은 <a href="#uv-python">uv python</a>을 참고하세요.</p>
<p><code>UV_PYTHON</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-install--python-platform"><a href="#uv-pip-install--python-platform"><code>--python-platform</code></a> <i>python-platform</i></dt><dd><p>요구 사항을 설치할 대상 플랫폼입니다.</p>
<p><code>x86_64-unknown-linux-gnu</code> 또는 <code>aarch64-apple-darwin</code>처럼 대상 플랫폼을 CPU, 공급업체, 운영 체제 이름으로 설명하는 문자열인 &quot;타깃 트리플(target triple)&quot;로 나타냅니다.</p>
<p>macOS(Darwin)를 대상으로 할 때 기본 최소 버전은 <code>13.0</code>입니다. 다른 최소 버전(예: <code>14.0</code>)을 지정하려면 <code>MACOSX_DEPLOYMENT_TARGET</code>을 사용하세요.</p>
<p>iOS를 대상으로 할 때 기본 최소 버전은 <code>13.0</code>입니다. 다른 최소 버전(예: <code>14.0</code>)을 지정하려면 <code>IPHONEOS_DEPLOYMENT_TARGET</code>을 사용하세요.</p>
<p>Android를 대상으로 할 때 기본 최소 Android API 수준은 <code>24</code>입니다. 다른 최소 버전(예: <code>26</code>)을 지정하려면 <code>ANDROID_API_LEVEL</code>을 사용하세요.</p>
<p>경고: 지정하면 uv는 <em>대상</em> 플랫폼과 호환되는 wheel을 선택하므로, 설치된 배포판이 <em>현재</em> 플랫폼과 호환되지 않을 수 있습니다. 반대로 소스에서 빌드한 배포판은 <em>현재</em> 플랫폼용으로 빌드되므로 <em>대상</em> 플랫폼과 호환되지 않을 수 있습니다. <code>--python-platform</code> 옵션은 고급 사용 사례를 위한 것입니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>windows</code>:  Windows의 기본 타깃인 <code>x86_64-pc-windows-msvc</code>의 별칭입니다.</li>
<li><code>linux</code>:  Linux의 기본 타깃인 <code>x86_64-unknown-linux-gnu</code>의 별칭입니다.</li>
<li><code>macos</code>:  macOS의 기본 타깃인 <code>aarch64-apple-darwin</code>의 별칭입니다.</li>
<li><code>x86_64-pc-windows-msvc</code>:  64비트 x86 Windows 타깃입니다.</li>
<li><code>aarch64-pc-windows-msvc</code>:  ARM64 Windows 타깃입니다.</li>
<li><code>i686-pc-windows-msvc</code>:  32비트 x86 Windows 타깃입니다.</li>
<li><code>x86_64-unknown-linux-gnu</code>:  x86 Linux 타깃입니다. <code>x86_64-manylinux_2_28</code>과 동일합니다.</li>
<li><code>aarch64-apple-darwin</code>:  Apple Silicon 기기에서 볼 수 있는 ARM 기반 macOS 타깃입니다.</li>
<li><code>x86_64-apple-darwin</code>:  x86 macOS 타깃입니다.</li>
<li><code>aarch64-unknown-linux-gnu</code>:  ARM64 Linux 타깃입니다. <code>aarch64-manylinux_2_28</code>과 동일합니다.</li>
<li><code>aarch64-unknown-linux-musl</code>:  ARM64 Linux 타깃입니다.</li>
<li><code>x86_64-unknown-linux-musl</code>:  <code>x86_64</code> Linux 타깃입니다.</li>
<li><code>riscv64-unknown-linux</code>:  RISCV64 Linux 타깃입니다.</li>
<li><code>x86_64-manylinux2014</code>:  <code>manylinux2014</code> 플랫폼용 <code>x86_64</code> 타깃입니다. <code>x86_64-manylinux_2_17</code>과 동일합니다.</li>
<li><code>x86_64-manylinux_2_17</code>:  <code>manylinux_2_17</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_28</code>:  <code>manylinux_2_28</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_31</code>:  <code>manylinux_2_31</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_32</code>:  <code>manylinux_2_32</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_33</code>:  <code>manylinux_2_33</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_34</code>:  <code>manylinux_2_34</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_35</code>:  <code>manylinux_2_35</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_36</code>:  <code>manylinux_2_36</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_37</code>:  <code>manylinux_2_37</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_38</code>:  <code>manylinux_2_38</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_39</code>:  <code>manylinux_2_39</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_40</code>:  <code>manylinux_2_40</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>aarch64-manylinux2014</code>:  <code>manylinux2014</code> 플랫폼용 ARM64 타깃입니다. <code>aarch64-manylinux_2_17</code>과 동일합니다.</li>
<li><code>aarch64-manylinux_2_17</code>:  <code>manylinux_2_17</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_28</code>:  <code>manylinux_2_28</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_31</code>:  <code>manylinux_2_31</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_32</code>:  <code>manylinux_2_32</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_33</code>:  <code>manylinux_2_33</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_34</code>:  <code>manylinux_2_34</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_35</code>:  <code>manylinux_2_35</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_36</code>:  <code>manylinux_2_36</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_37</code>:  <code>manylinux_2_37</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_38</code>:  <code>manylinux_2_38</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_39</code>:  <code>manylinux_2_39</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_40</code>:  <code>manylinux_2_40</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-linux-android</code>:  ARM64 Android 타깃입니다.</li>
<li><code>x86_64-linux-android</code>:  <code>x86_64</code> Android 타깃입니다.</li>
<li><code>wasm32-pyodide2024</code>:  Pyodide 2024 플랫폼을 사용하는 wasm32 타깃입니다. Python 3.12와 함께 사용하기 위한 것입니다. <a href="https://pyodide.org/en/stable/development/abi/312.html">https://pyodide.org/en/stable/development/abi/312.html</a>을 참고하세요.</li>
<li><code>wasm32-pyodide2025</code>:  Pyodide 2025 플랫폼을 사용하는 wasm32 타깃입니다. Python 3.13과 함께 사용하기 위한 것입니다. <a href="https://pyodide.org/en/stable/development/abi/313.html">https://pyodide.org/en/stable/development/abi/313.html</a>을 참고하세요.</li>
<li><code>wasm32-pyemscripten_2026_0</code>:  <code>pyemscripten_2026_0</code> 플랫폼을 사용하는 wasm32 타깃입니다. Python 3.14와 함께 사용하기 위한 것입니다. <a href="https://pyodide.org/en/stable/development/abi/314.html">https://pyodide.org/en/stable/development/abi/314.html</a>을 참고하세요.</li>
<li><code>arm64-apple-ios</code>:  iOS 기기용 ARM64 타깃입니다.</li>
<li><code>arm64-apple-ios-simulator</code>:  iOS 시뮬레이터용 ARM64 타깃입니다.</li>
<li><code>x86_64-apple-ios-simulator</code>:  iOS 시뮬레이터용 <code>x86_64</code> 타깃입니다.</li>
</ul></dd><dt id="uv-pip-install--python-version"><a href="#uv-pip-install--python-version"><code>--python-version</code></a> <i>python-version</i></dt><dd><p>요구 사항이 지원해야 하는 최소 Python 버전입니다(예: <code>3.7</code> 또는 <code>3.7.9</code>).</p>
<p>패치 버전을 생략하면 최소 패치 버전으로 가정합니다. 예를 들어 <code>3.7</code>은 <code>3.7.0</code>으로 매핑됩니다.</p>
</dd><dt id="uv-pip-install--quiet"><a href="#uv-pip-install--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-pip-install--refresh"><a href="#uv-pip-install--refresh"><code>--refresh</code></a></dt><dd><p>캐시된 모든 데이터를 새로 고칩니다.</p>
</dd><dt id="uv-pip-install--refresh-package"><a href="#uv-pip-install--refresh-package"><code>--refresh-package</code></a> <i>refresh-package</i></dt><dd><p>특정 패키지의 캐시된 데이터를 새로 고칩니다.</p>
</dd><dt id="uv-pip-install--reinstall"><a href="#uv-pip-install--reinstall"><code>--reinstall</code></a>, <code>--force-reinstall</code></dt><dd><p>이미 설치되어 있는지와 관계없이 모든 패키지를 다시 설치합니다. <code>--refresh</code>를 함께 적용합니다.</p>
</dd><dt id="uv-pip-install--reinstall-package"><a href="#uv-pip-install--reinstall-package"><code>--reinstall-package</code></a> <i>reinstall-package</i></dt><dd><p>이미 설치되어 있는지와 관계없이 특정 패키지를 다시 설치합니다. <code>--refresh-package</code>를 함께 적용합니다.</p>
</dd><dt id="uv-pip-install--require-build-hashes"><a href="#uv-pip-install--require-build-hashes"><code>--require-build-hashes</code></a></dt><dd><p>모든 빌드 의존성에 해시를 요구합니다.</p>
<p>해시가 포함된 요구 사항은 <code>--build-constraint</code>에 전달하는 파일로 제공하세요. 런타임 의존성에는 해시를 요구하지 않습니다. 런타임 의존성에는 <code>--require-hashes</code>를 사용하세요.</p>
<p>번들로 포함된 <code>uv_build</code> 백엔드는 uv 실행 파일의 일부이므로 uv가 이를 사용할 때는 해시가 필요하지 않습니다. 빌드 격리를 비활성화하면 빌드 의존성이 이미 설치되어 있어야 하며 그 해시는 확인하지 않습니다.</p>
</dd><dt id="uv-pip-install--require-hashes"><a href="#uv-pip-install--require-hashes"><code>--require-hashes</code></a></dt><dd><p>각 요구 사항에 일치하는 해시를 요구합니다.</p>
<p>기본적으로 uv는 요구 사항 파일에 있는 해시를 검증하지만, 모든 요구 사항에 연결된 해시가 있을 것을 요구하지는 않습니다.</p>
<p><code>--require-hashes</code>를 활성화하면 <em>모든</em> 요구 사항에 해시 또는 해시 집합이 포함되어야 하며, <em>모든</em> 요구 사항을 정확한 버전(예: <code>==1.0.0</code>)으로 고정하거나 직접 URL로 지정해야 합니다.</p>
<p>모든 빌드 의존성에 해시를 요구하려면 <code>--require-build-hashes</code>를 사용하세요.</p>
<p>해시 확인 모드에는 다음과 같은 여러 추가 제약이 있습니다.</p>
<ul>
<li>Git 의존성은 지원하지 않습니다. - 편집 가능한 설치는 지원하지 않습니다. - 로컬 의존성은 디렉터리가 아니라 특정 wheel(<code>.whl</code>) 또는 소스 아카이브(<code>.zip</code>, <code>.tar.gz</code>)를 가리키는 경우가 아니면 지원하지 않습니다.</li>
</ul>
<p><code>UV_REQUIRE_HASHES</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-install--requirements"><a href="#uv-pip-install--requirements"><code>--requirements</code></a>, <code>--requirement</code>, <code>-r</code> <i>requirements</i></dt><dd><p>주어진 파일에 나열된 패키지를 설치합니다.</p>
<p>지원되는 형식은 <code>requirements.txt</code>, 인라인 메타데이터가 있는 <code>.py</code> 파일, <code>pylock.toml</code>, <code>pyproject.toml</code>, <code>setup.py</code>, <code>setup.cfg</code>입니다.</p>
<p><code>pyproject.toml</code>, <code>setup.py</code> 또는 <code>setup.cfg</code> 파일을 제공하면 uv는 해당 프로젝트의 요구 사항을 추출합니다.</p>
<p><code>-</code>를 제공하면 표준 입력에서 요구 사항을 읽습니다.</p>
</dd><dt id="uv-pip-install--resolution"><a href="#uv-pip-install--resolution"><code>--resolution</code></a> <i>resolution</i></dt><dd><p>주어진 패키지 요구 사항에 대해 호환되는 여러 버전 중에서 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 각 패키지의 호환되는 최신 버전을 사용합니다(<code>highest</code>).</p>
<p><code>UV_RESOLUTION</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>highest</code>:  각 패키지의 호환되는 가장 높은 버전으로 해석합니다.</li>
<li><code>lowest</code>:  각 패키지의 호환되는 가장 낮은 버전으로 해석합니다.</li>
<li><code>lowest-direct</code>:  직접 의존성은 호환되는 가장 낮은 버전으로, 전이 의존성은 호환되는 가장 높은 버전으로 해석합니다.</li>
</ul></dd><dt id="uv-pip-install--strict"><a href="#uv-pip-install--strict"><code>--strict</code></a></dt><dd><p>설치를 완료한 뒤 Python 환경의 유효성을 검사하여 누락된 의존성이 있는 패키지나 기타 문제를 감지합니다.</p>
</dd><dt id="uv-pip-install--system"><a href="#uv-pip-install--system"><code>--system</code></a></dt><dd><p>패키지를 시스템 Python 환경에 설치합니다 [env: UV_PIP_SYSTEM_PYTHON=]</p>
<p>기본적으로 uv는 현재 작업 디렉터리 또는 상위 디렉터리의 가상 환경에 설치합니다. <code>--system</code> 옵션은 대신 시스템 <code>PATH</code>에서 찾은 첫 번째 Python을 사용하도록 uv에 지시합니다.</p>
<p>경고: <code>--system</code>은 지속적 통합(CI) 환경에서 사용하기 위한 것이며, 시스템 Python 설치본을 수정할 수 있으므로 주의해서 사용해야 합니다.</p>
</dd><dt id="uv-pip-install--system-certs"><a href="#uv-pip-install--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-pip-install--target"><a href="#uv-pip-install--target"><code>--target</code></a>, <code>-t</code> <i>target</i></dt><dd><p>패키지를 가상 환경이나 시스템 Python 환경이 아니라 지정한 디렉터리에 설치합니다. 패키지는 디렉터리의 최상위 수준에 설치됩니다.</p>
<p>다른 설치 작업과 달리 이 명령은 기존 Python 환경을 검색할 필요가 없으며, 패키지 해석에 사용할 Python 인터프리터만 검색합니다. 적합한 Python 인터프리터를 찾을 수 없으면 uv가 설치합니다. 이를 비활성화하려면 <code>--no-python-downloads</code>를 추가하세요.</p>
</dd><dt id="uv-pip-install--tls-ca-store"><a href="#uv-pip-install--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-pip-install--torch-backend"><a href="#uv-pip-install--torch-backend"><code>--torch-backend</code></a> <i>torch-backend</i></dt><dd><p>PyTorch 생태계의 패키지를 가져올 때 사용할 백엔드입니다(예: <code>cpu</code>, <code>cu126</code> 또는 <code>auto</code>)</p>
<p>설정하면 uv는 PyTorch 생태계의 패키지에 대해 구성된 인덱스 URL을 무시하고 대신 정의된 백엔드를 사용합니다.</p>
<p>예를 들어 <code>cpu</code>로 설정하면 uv는 CPU 전용 PyTorch 인덱스를 사용하고, <code>cu126</code>으로 설정하면 CUDA 12.6용 PyTorch 인덱스를 사용합니다.</p>
<p><code>auto</code> 모드는 현재 설치된 CUDA 드라이버를 기준으로 적절한 PyTorch 인덱스를 감지하려고 시도합니다.</p>
<p>이 옵션은 미리 보기 상태이며 향후 어떤 릴리스에서든 변경될 수 있습니다.</p>
<p><code>UV_TORCH_BACKEND</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>auto</code>:  운영 체제와 CUDA 드라이버 버전을 기준으로 적절한 PyTorch 인덱스를 선택합니다.</li>
<li><code>cpu</code>:  CPU 전용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu132</code>:  CUDA 13.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu130</code>:  CUDA 13.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu129</code>:  CUDA 12.9용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu128</code>:  CUDA 12.8용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu126</code>:  CUDA 12.6용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu125</code>:  CUDA 12.5용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu124</code>:  CUDA 12.4용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu123</code>:  CUDA 12.3용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu122</code>:  CUDA 12.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu121</code>:  CUDA 12.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu120</code>:  CUDA 12.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu118</code>:  CUDA 11.8용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu117</code>:  CUDA 11.7용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu116</code>:  CUDA 11.6용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu115</code>:  CUDA 11.5용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu114</code>:  CUDA 11.4용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu113</code>:  CUDA 11.3용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu112</code>:  CUDA 11.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu111</code>:  CUDA 11.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu110</code>:  CUDA 11.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu102</code>:  CUDA 10.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu101</code>:  CUDA 10.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu100</code>:  CUDA 10.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu92</code>:  CUDA 9.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu91</code>:  CUDA 9.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu90</code>:  CUDA 9.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>cu80</code>:  CUDA 8.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm7.2</code>:  ROCm 7.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm7.1</code>:  ROCm 7.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm7.0</code>:  ROCm 7.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm6.4</code>:  ROCm 6.4용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm6.3</code>:  ROCm 6.3용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm6.2.4</code>:  ROCm 6.2.4용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm6.2</code>:  ROCm 6.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm6.1</code>:  ROCm 6.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm6.0</code>:  ROCm 6.0용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.7</code>:  ROCm 5.7용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.6</code>:  ROCm 5.6용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.5</code>:  ROCm 5.5용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.4.2</code>:  ROCm 5.4.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.4</code>:  ROCm 5.4용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.3</code>:  ROCm 5.3용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.2</code>:  ROCm 5.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm5.1.1</code>:  ROCm 5.1.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm4.2</code>:  ROCm 4.2용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm4.1</code>:  ROCm 4.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>rocm4.0.1</code>:  ROCm 4.0.1용 PyTorch 인덱스를 사용합니다.</li>
<li><code>xpu</code>:  Intel XPU용 PyTorch 인덱스를 사용합니다.</li>
</ul></dd><dt id="uv-pip-install--upgrade"><a href="#uv-pip-install--upgrade"><code>--upgrade</code></a>, <code>-U</code></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 패키지 업그레이드를 허용합니다. <code>--refresh</code>를 함께 적용합니다.</p>
</dd><dt id="uv-pip-install--upgrade-package"><a href="#uv-pip-install--upgrade-package"><code>--upgrade-package</code></a>, <code>-P</code> <i>upgrade-package</i></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 특정 패키지의 업그레이드를 허용합니다. <code>--refresh-package</code>를 함께 적용합니다.</p>
</dd><dt id="uv-pip-install--user"><a href="#uv-pip-install--user"><code>--user</code></a></dt><dt id="uv-pip-install--verbose"><a href="#uv-pip-install--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

### uv pip uninstall

환경에서 패키지를 제거합니다.

<h3 class="cli-reference">사용법</h3>

```
uv pip uninstall [OPTIONS] <PACKAGE|--requirements <REQUIREMENTS>>
```

<h3 class="cli-reference">인수</h3>

<dl class="cli-reference"><dt id="uv-pip-uninstall--package"><a href="#uv-pip-uninstall--package"><code>PACKAGE</code></a></dt><dd><p>나열한 모든 패키지를 제거합니다.</p>
</dd></dl>

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-pip-uninstall--allow-insecure-host"><a href="#uv-pip-uninstall--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-uninstall--break-system-packages"><a href="#uv-pip-uninstall--break-system-packages"><code>--break-system-packages</code></a></dt><dd><p>uv가 <code>EXTERNALLY-MANAGED</code> Python 설치본을 수정하도록 허용합니다.</p>
<p>경고: <code>--break-system-packages</code>는 지속적 통합(CI) 환경에서 <code>apt</code> 같은 외부 패키지 관리자가 관리하는 Python 설치본에 설치할 때 사용하기 위한 것입니다. 그러한 Python 설치본은 다른 패키지 관리자(uv나 <code>pip</code> 등)에 의한 수정을 명시적으로 권장하지 않으므로 주의해서 사용해야 합니다.</p>
<p><code>UV_BREAK_SYSTEM_PACKAGES</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-uninstall--cache-dir"><a href="#uv-pip-uninstall--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-uninstall--cert"><a href="#uv-pip-uninstall--cert"><code>--cert</code></a> <i>file</i></dt><dd><p>PEM으로 인코딩된 CA 인증서 번들의 경로입니다.</p>
<p>지정하면 기본 인증서 소스를 재정의합니다.</p>
</dd><dt id="uv-pip-uninstall--color"><a href="#uv-pip-uninstall--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-pip-uninstall--config-file"><a href="#uv-pip-uninstall--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-uninstall--directory"><a href="#uv-pip-uninstall--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-uninstall--dry-run"><a href="#uv-pip-uninstall--dry-run"><code>--dry-run</code></a></dt><dd><p>모의 실행을 수행합니다. 즉, 실제로 아무것도 제거하지 않고 결과 계획을 출력합니다.</p>
</dd><dt id="uv-pip-uninstall--help"><a href="#uv-pip-uninstall--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-pip-uninstall--keyring-provider"><a href="#uv-pip-uninstall--keyring-provider"><code>--keyring-provider</code></a> <i>keyring-provider</i></dt><dd><p>원격 요구 사항 파일의 인증에 <code>keyring</code> 사용을 시도합니다.</p>
<p>현재는 <code>--keyring-provider subprocess</code>만 지원하며, 이는 uv가 <code>keyring</code> CLI를 사용하여 인증을 처리하도록 구성합니다.</p>
<p>기본값은 <code>disabled</code>입니다.</p>
<p><code>UV_KEYRING_PROVIDER</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disabled</code>:  자격 증명 조회에 keyring을 사용하지 않습니다.</li>
<li><code>subprocess</code>:  자격 증명 조회에 <code>keyring</code> 명령을 사용합니다.</li>
</ul></dd><dt id="uv-pip-uninstall--managed-python"><a href="#uv-pip-uninstall--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-pip-uninstall--no-break-system-packages"><a href="#uv-pip-uninstall--no-break-system-packages"><code>--no-break-system-packages</code></a></dt><dt id="uv-pip-uninstall--no-cache"><a href="#uv-pip-uninstall--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-uninstall--no-config"><a href="#uv-pip-uninstall--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-uninstall--no-managed-python"><a href="#uv-pip-uninstall--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-pip-uninstall--no-progress"><a href="#uv-pip-uninstall--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-pip-uninstall--no-python-downloads"><a href="#uv-pip-uninstall--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-pip-uninstall--offline"><a href="#uv-pip-uninstall--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-pip-uninstall--prefix"><a href="#uv-pip-uninstall--prefix"><code>--prefix</code></a> <i>prefix</i></dt><dd><p>지정한 <code>--prefix</code> 디렉터리에서 패키지를 제거합니다.</p>
</dd><dt id="uv-pip-uninstall--project"><a href="#uv-pip-uninstall--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-uninstall--python"><a href="#uv-pip-uninstall--python"><code>--python</code></a>, <code>-p</code> <i>python</i></dt><dd><p>패키지를 제거할 Python 인터프리터입니다.</p>
<p>기본적으로 제거에는 가상 환경이 필요합니다. 다른 Python의 경로를 제공할 수 있지만, 시스템 Python 설치본을 수정할 수 있으므로 지속적 통합(CI) 환경에서만 권장하며 주의해서 사용해야 합니다.</p>
<p>Python 검색과 지원되는 요청 형식에 대한 자세한 내용은 <a href="#uv-python">uv python</a>을 참고하세요.</p>
<p><code>UV_PYTHON</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-uninstall--quiet"><a href="#uv-pip-uninstall--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-pip-uninstall--requirements"><a href="#uv-pip-uninstall--requirements"><code>--requirements</code></a>, <code>--requirement</code>, <code>-r</code> <i>requirements</i></dt><dd><p>주어진 파일에 나열된 패키지를 제거합니다.</p>
<p>지원되는 형식은 <code>requirements.txt</code>, 인라인 메타데이터가 있는 <code>.py</code> 파일, <code>pylock.toml</code>, <code>pyproject.toml</code>, <code>setup.py</code>, <code>setup.cfg</code>입니다.</p>
</dd><dt id="uv-pip-uninstall--system"><a href="#uv-pip-uninstall--system"><code>--system</code></a></dt><dd><p>시스템 Python을 사용하여 패키지를 제거합니다 [env: UV_PIP_SYSTEM_PYTHON=]</p>
<p>기본적으로 uv는 현재 작업 디렉터리 또는 상위 디렉터리의 가상 환경에서 제거합니다. <code>--system</code> 옵션은 대신 시스템 <code>PATH</code>에서 찾은 첫 번째 Python을 사용하도록 uv에 지시합니다.</p>
<p>경고: <code>--system</code>은 지속적 통합(CI) 환경에서 사용하기 위한 것이며, 시스템 Python 설치본을 수정할 수 있으므로 주의해서 사용해야 합니다.</p>
</dd><dt id="uv-pip-uninstall--system-certs"><a href="#uv-pip-uninstall--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-pip-uninstall--target"><a href="#uv-pip-uninstall--target"><code>--target</code></a>, <code>-t</code> <i>target</i></dt><dd><p>지정한 <code>--target</code> 디렉터리에서 패키지를 제거합니다.</p>
</dd><dt id="uv-pip-uninstall--tls-ca-store"><a href="#uv-pip-uninstall--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-pip-uninstall--verbose"><a href="#uv-pip-uninstall--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

### uv pip freeze

환경에 설치된 패키지를 요구 사항 형식으로 나열합니다.

<h3 class="cli-reference">사용법</h3>

```
uv pip freeze [OPTIONS]
```

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-pip-freeze--allow-insecure-host"><a href="#uv-pip-freeze--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-freeze--cache-dir"><a href="#uv-pip-freeze--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-freeze--cert"><a href="#uv-pip-freeze--cert"><code>--cert</code></a> <i>file</i></dt><dd><p>PEM으로 인코딩된 CA 인증서 번들의 경로입니다.</p>
<p>지정하면 기본 인증서 소스를 재정의합니다.</p>
</dd><dt id="uv-pip-freeze--color"><a href="#uv-pip-freeze--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-pip-freeze--config-file"><a href="#uv-pip-freeze--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-freeze--directory"><a href="#uv-pip-freeze--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-freeze--exclude"><a href="#uv-pip-freeze--exclude"><code>--exclude</code></a> <i>exclude</i></dt><dd><p>지정한 패키지를 출력에서 제외합니다.</p>
</dd><dt id="uv-pip-freeze--exclude-editable"><a href="#uv-pip-freeze--exclude-editable"><code>--exclude-editable</code></a></dt><dd><p>모든 편집 가능한 패키지를 출력에서 제외합니다.</p>
</dd><dt id="uv-pip-freeze--help"><a href="#uv-pip-freeze--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-pip-freeze--managed-python"><a href="#uv-pip-freeze--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-pip-freeze--no-cache"><a href="#uv-pip-freeze--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-freeze--no-config"><a href="#uv-pip-freeze--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-freeze--no-managed-python"><a href="#uv-pip-freeze--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-pip-freeze--no-progress"><a href="#uv-pip-freeze--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-pip-freeze--no-python-downloads"><a href="#uv-pip-freeze--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-pip-freeze--offline"><a href="#uv-pip-freeze--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-pip-freeze--path"><a href="#uv-pip-freeze--path"><code>--path</code></a> <i>paths</i></dt><dd><p>패키지를 나열할 때 지정한 설치 경로로 제한합니다(여러 번 사용할 수 있음)</p>
</dd><dt id="uv-pip-freeze--prefix"><a href="#uv-pip-freeze--prefix"><code>--prefix</code></a> <i>prefix</i></dt><dd><p>지정한 <code>--prefix</code> 디렉터리의 패키지를 나열합니다.</p>
</dd><dt id="uv-pip-freeze--project"><a href="#uv-pip-freeze--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-freeze--python"><a href="#uv-pip-freeze--python"><code>--python</code></a>, <code>-p</code> <i>python</i></dt><dd><p>패키지를 나열할 Python 인터프리터입니다.</p>
<p>기본적으로 uv는 가상 환경의 패키지를 나열하지만, 가상 환경을 찾을 수 없으면 시스템 Python 환경의 패키지를 표시합니다.</p>
<p>Python 검색과 지원되는 요청 형식에 대한 자세한 내용은 <a href="#uv-python">uv python</a>을 참고하세요.</p>
<p><code>UV_PYTHON</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-freeze--quiet"><a href="#uv-pip-freeze--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-pip-freeze--strict"><a href="#uv-pip-freeze--strict"><code>--strict</code></a></dt><dd><p>Python 환경의 유효성을 검사하여 누락된 의존성이 있는 패키지와 기타 문제를 감지합니다.</p>
</dd><dt id="uv-pip-freeze--system"><a href="#uv-pip-freeze--system"><code>--system</code></a></dt><dd><p>시스템 Python 환경의 패키지를 나열합니다 [env: UV_PIP_SYSTEM_PYTHON=]</p>
<p>가상 환경의 검색을 비활성화합니다.</p>
<p>Python 검색에 대한 자세한 내용은 <a href="#uv-python">uv python</a>을 참고하세요.</p>
</dd><dt id="uv-pip-freeze--system-certs"><a href="#uv-pip-freeze--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-pip-freeze--target"><a href="#uv-pip-freeze--target"><code>--target</code></a>, <code>-t</code> <i>target</i></dt><dd><p>지정한 <code>--target</code> 디렉터리의 패키지를 나열합니다.</p>
</dd><dt id="uv-pip-freeze--tls-ca-store"><a href="#uv-pip-freeze--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-pip-freeze--verbose"><a href="#uv-pip-freeze--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

### uv pip list

환경에 설치된 패키지를 표 형식으로 나열합니다.

<h3 class="cli-reference">사용법</h3>

```
uv pip list [OPTIONS]
```

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-pip-list--allow-insecure-host"><a href="#uv-pip-list--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-list--cache-dir"><a href="#uv-pip-list--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-list--cert"><a href="#uv-pip-list--cert"><code>--cert</code></a> <i>file</i></dt><dd><p>PEM으로 인코딩된 CA 인증서 번들의 경로입니다.</p>
<p>지정하면 기본 인증서 소스를 재정의합니다.</p>
</dd><dt id="uv-pip-list--color"><a href="#uv-pip-list--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-pip-list--config-file"><a href="#uv-pip-list--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-list--default-index"><a href="#uv-pip-list--default-index"><code>--default-index</code></a> <i>default-index</i></dt><dd><p>기본 패키지 인덱스입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--index</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p><code>UV_DEFAULT_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-list--directory"><a href="#uv-pip-list--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-list--editable"><a href="#uv-pip-list--editable"><code>--editable</code></a>, <code>-e</code></dt><dd><p>편집 가능한 프로젝트만 포함합니다.</p>
</dd><dt id="uv-pip-list--exclude"><a href="#uv-pip-list--exclude"><code>--exclude</code></a> <i>exclude</i></dt><dd><p>지정한 패키지를 출력에서 제외합니다.</p>
</dd><dt id="uv-pip-list--exclude-editable"><a href="#uv-pip-list--exclude-editable"><code>--exclude-editable</code></a></dt><dd><p>모든 편집 가능한 패키지를 출력에서 제외합니다.</p>
</dd><dt id="uv-pip-list--exclude-newer"><a href="#uv-pip-list--exclude-newer"><code>--exclude-newer</code></a> <i>exclude-newer</i></dt><dd><p>후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p>날짜는 패키지 버전의 릴리스 날짜가 아니라 각 개별 배포 아티팩트의 업로드 시각(즉, 각 파일이 패키지 인덱스에 업로드된 시각)과 비교합니다.</p>
<p>RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)을 받습니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p><code>exclude-newer</code>를 비활성화하려면 <code>false</code>를 사용하세요.</p>
<p><code>UV_EXCLUDE_NEWER</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-list--exclude-newer-package"><a href="#uv-pip-list--exclude-newer-package"><code>--exclude-newer-package</code></a> <i>exclude-newer-package</i></dt><dd><p>특정 패키지에 대해 후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p><code>PACKAGE=DATE</code> 형식의 패키지와 날짜 쌍을 받습니다. 여기서 <code>DATE</code>는 RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)입니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-pip-list--extra-index-url"><a href="#uv-pip-list--extra-index-url"><code>--extra-index-url</code></a> <i>extra-index-url</i></dt><dd><p>(사용 중단: 대신 <code>--index</code>를 사용하세요) <code>--index-url</code>에 더해 사용할 추가 패키지 인덱스 URL입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--index-url</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--extra-index-url</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>UV_EXTRA_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-list--find-links"><a href="#uv-pip-list--find-links"><code>--find-links</code></a>, <code>-f</code> <i>find-links</i></dt><dd><p>레지스트리 인덱스에서 찾은 배포판 외에 후보 배포판을 검색할 위치입니다.</p>
<p>경로인 경우 대상은 최상위 수준에 wheel 파일(<code>.whl</code>) 또는 소스 배포판(예: <code>.tar.gz</code> 또는 <code>.zip</code>) 형태의 패키지를 포함하는 디렉터리여야 합니다.</p>
<p>URL인 경우 페이지는 위에서 설명한 형식을 따르는 패키지 파일 링크의 단순 목록을 포함해야 합니다.</p>
<p><code>UV_FIND_LINKS</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-list--format"><a href="#uv-pip-list--format"><code>--format</code></a> <i>format</i></dt><dd><p>출력 형식을 선택합니다.</p>
<p>[기본값: columns]</p><p>가능한 값:</p>
<ul>
<li><code>columns</code>:  패키지 목록을 사람이 읽을 수 있는 표로 표시합니다.</li>
<li><code>freeze</code>:  패키지 목록을 <code>pip freeze</code>와 비슷한 형식으로, 한 줄에 패키지 하나씩 버전과 함께 표시합니다.</li>
<li><code>json</code>:  패키지 목록을 기계가 읽을 수 있는 JSON 형식으로 표시합니다.</li>
</ul></dd><dt id="uv-pip-list--help"><a href="#uv-pip-list--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-pip-list--index"><a href="#uv-pip-list--index"><code>--index</code></a> <i>index</i></dt><dd><p>기본 인덱스에 더해 의존성을 해석할 때 사용할 인덱스입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--default-index</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--index</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p>상대 경로를 인덱스 이름과 구분하려면 Unix에서는 <code>./</code> 또는 <code>../</code>를, Windows에서는 <code>.\\</code>, <code>..\\</code>, <code>./</code> 또는 <code>../</code>를 사용할 수 있습니다.</p>
<p><code>UV_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-list--index-strategy"><a href="#uv-pip-list--index-strategy"><code>--index-strategy</code></a> <i>index-strategy</i></dt><dd><p>여러 인덱스 URL에 대해 해석할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 주어진 패키지를 사용할 수 있는 첫 번째 인덱스에서 멈추고, 해석을 그 첫 번째 인덱스에 있는 것으로 제한합니다(<code>first-index</code>). 이렇게 하면 공격자가 같은 이름의 악성 패키지를 다른 인덱스에 업로드하는 &quot;의존성 혼동(dependency confusion)&quot; 공격을 방지합니다.</p>
<p><code>UV_INDEX_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>first-index</code>:  주어진 패키지 이름에 일치하는 항목을 반환하는 첫 번째 인덱스의 결과만 사용합니다.</li>
<li><code>unsafe-first-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하되, 첫 번째 인덱스의 버전을 모두 소진한 뒤 다음 인덱스로 넘어갑니다.</li>
<li><code>unsafe-best-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하고 발견된 &quot;최선의&quot; 버전을 선호합니다. 패키지 버전이 여러 인덱스에 있으면 첫 번째 인덱스의 항목만 봅니다.</li>
</ul></dd><dt id="uv-pip-list--index-url"><a href="#uv-pip-list--index-url"><code>--index-url</code></a>, <code>-i</code> <i>index-url</i></dt><dd><p>(사용 중단: 대신 <code>--default-index</code>를 사용하세요) Python 패키지 인덱스의 URL입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--extra-index-url</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>UV_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-list--keyring-provider"><a href="#uv-pip-list--keyring-provider"><code>--keyring-provider</code></a> <i>keyring-provider</i></dt><dd><p>인덱스 URL 인증에 <code>keyring</code> 사용을 시도합니다.</p>
<p>현재는 <code>--keyring-provider subprocess</code>만 지원하며, 이는 uv가 <code>keyring</code> CLI를 사용하여 인증을 처리하도록 구성합니다.</p>
<p>기본값은 <code>disabled</code>입니다.</p>
<p><code>UV_KEYRING_PROVIDER</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disabled</code>:  자격 증명 조회에 keyring을 사용하지 않습니다.</li>
<li><code>subprocess</code>:  자격 증명 조회에 <code>keyring</code> 명령을 사용합니다.</li>
</ul></dd><dt id="uv-pip-list--managed-python"><a href="#uv-pip-list--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-pip-list--no-cache"><a href="#uv-pip-list--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-list--no-config"><a href="#uv-pip-list--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-list--no-index"><a href="#uv-pip-list--no-index"><code>--no-index</code></a></dt><dd><p>레지스트리 인덱스(예: PyPI)를 무시하고, 대신 직접 URL 의존성과 <code>--find-links</code>로 제공한 의존성에 의존합니다.</p>
</dd><dt id="uv-pip-list--no-managed-python"><a href="#uv-pip-list--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-pip-list--no-progress"><a href="#uv-pip-list--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-pip-list--no-python-downloads"><a href="#uv-pip-list--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-pip-list--offline"><a href="#uv-pip-list--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-pip-list--outdated"><a href="#uv-pip-list--outdated"><code>--outdated</code></a></dt><dd><p>오래된 패키지를 나열합니다.</p>
<p>각 패키지의 최신 버전이 설치된 버전과 함께 표시됩니다. 최신 상태인 패키지는 출력에서 생략됩니다.</p>
</dd><dt id="uv-pip-list--prefix"><a href="#uv-pip-list--prefix"><code>--prefix</code></a> <i>prefix</i></dt><dd><p>지정한 <code>--prefix</code> 디렉터리의 패키지를 나열합니다.</p>
</dd><dt id="uv-pip-list--project"><a href="#uv-pip-list--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-list--python"><a href="#uv-pip-list--python"><code>--python</code></a>, <code>-p</code> <i>python</i></dt><dd><p>패키지를 나열할 Python 인터프리터입니다.</p>
<p>기본적으로 uv는 가상 환경의 패키지를 나열하지만, 가상 환경을 찾을 수 없으면 시스템 Python 환경의 패키지를 표시합니다.</p>
<p>Python 검색과 지원되는 요청 형식에 대한 자세한 내용은 <a href="#uv-python">uv python</a>을 참고하세요.</p>
<p><code>UV_PYTHON</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-list--quiet"><a href="#uv-pip-list--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-pip-list--strict"><a href="#uv-pip-list--strict"><code>--strict</code></a></dt><dd><p>Python 환경의 유효성을 검사하여 누락된 의존성이 있는 패키지와 기타 문제를 감지합니다.</p>
</dd><dt id="uv-pip-list--system"><a href="#uv-pip-list--system"><code>--system</code></a></dt><dd><p>시스템 Python 환경의 패키지를 나열합니다 [env: UV_PIP_SYSTEM_PYTHON=]</p>
<p>가상 환경의 검색을 비활성화합니다.</p>
<p>Python 검색에 대한 자세한 내용은 <a href="#uv-python">uv python</a>을 참고하세요.</p>
</dd><dt id="uv-pip-list--system-certs"><a href="#uv-pip-list--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-pip-list--target"><a href="#uv-pip-list--target"><code>--target</code></a>, <code>-t</code> <i>target</i></dt><dd><p>지정한 <code>--target</code> 디렉터리의 패키지를 나열합니다.</p>
</dd><dt id="uv-pip-list--tls-ca-store"><a href="#uv-pip-list--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-pip-list--verbose"><a href="#uv-pip-list--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

### uv pip show

설치된 하나 이상의 패키지에 대한 정보를 표시합니다.

<h3 class="cli-reference">사용법</h3>

```
uv pip show [OPTIONS] [PACKAGE]...
```

<h3 class="cli-reference">인수</h3>

<dl class="cli-reference"><dt id="uv-pip-show--package"><a href="#uv-pip-show--package"><code>PACKAGE</code></a></dt><dd><p>표시할 패키지입니다.</p>
</dd></dl>

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-pip-show--allow-insecure-host"><a href="#uv-pip-show--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-show--cache-dir"><a href="#uv-pip-show--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-show--cert"><a href="#uv-pip-show--cert"><code>--cert</code></a> <i>file</i></dt><dd><p>PEM으로 인코딩된 CA 인증서 번들의 경로입니다.</p>
<p>지정하면 기본 인증서 소스를 재정의합니다.</p>
</dd><dt id="uv-pip-show--color"><a href="#uv-pip-show--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-pip-show--config-file"><a href="#uv-pip-show--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-show--directory"><a href="#uv-pip-show--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-show--files"><a href="#uv-pip-show--files"><code>--files</code></a>, <code>-f</code></dt><dd><p>각 패키지에 대해 설치된 파일의 전체 목록을 표시합니다.</p>
</dd><dt id="uv-pip-show--help"><a href="#uv-pip-show--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-pip-show--managed-python"><a href="#uv-pip-show--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-pip-show--no-cache"><a href="#uv-pip-show--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-show--no-config"><a href="#uv-pip-show--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-show--no-managed-python"><a href="#uv-pip-show--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-pip-show--no-progress"><a href="#uv-pip-show--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-pip-show--no-python-downloads"><a href="#uv-pip-show--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-pip-show--offline"><a href="#uv-pip-show--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-pip-show--prefix"><a href="#uv-pip-show--prefix"><code>--prefix</code></a> <i>prefix</i></dt><dd><p>지정한 <code>--prefix</code> 디렉터리의 패키지를 표시합니다.</p>
</dd><dt id="uv-pip-show--project"><a href="#uv-pip-show--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-show--python"><a href="#uv-pip-show--python"><code>--python</code></a>, <code>-p</code> <i>python</i></dt><dd><p>패키지를 찾을 Python 인터프리터입니다.</p>
<p>기본적으로 uv는 가상 환경에서 패키지를 찾지만, 가상 환경을 찾을 수 없으면 시스템 Python 환경에서 패키지를 찾습니다.</p>
<p>Python 검색과 지원되는 요청 형식에 대한 자세한 내용은 <a href="#uv-python">uv python</a>을 참고하세요.</p>
<p><code>UV_PYTHON</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-show--quiet"><a href="#uv-pip-show--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-pip-show--strict"><a href="#uv-pip-show--strict"><code>--strict</code></a></dt><dd><p>Python 환경의 유효성을 검사하여 누락된 의존성이 있는 패키지와 기타 문제를 감지합니다.</p>
</dd><dt id="uv-pip-show--system"><a href="#uv-pip-show--system"><code>--system</code></a></dt><dd><p>시스템 Python 환경의 패키지를 표시합니다 [env: UV_PIP_SYSTEM_PYTHON=]</p>
<p>가상 환경의 검색을 비활성화합니다.</p>
<p>Python 검색에 대한 자세한 내용은 <a href="#uv-python">uv python</a>을 참고하세요.</p>
</dd><dt id="uv-pip-show--system-certs"><a href="#uv-pip-show--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-pip-show--target"><a href="#uv-pip-show--target"><code>--target</code></a>, <code>-t</code> <i>target</i></dt><dd><p>지정한 <code>--target</code> 디렉터리의 패키지를 표시합니다.</p>
</dd><dt id="uv-pip-show--tls-ca-store"><a href="#uv-pip-show--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-pip-show--verbose"><a href="#uv-pip-show--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

### uv pip tree

환경의 의존성 트리를 표시합니다.

<h3 class="cli-reference">사용법</h3>

```
uv pip tree [OPTIONS]
```

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-pip-tree--allow-insecure-host"><a href="#uv-pip-tree--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-tree--cache-dir"><a href="#uv-pip-tree--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-tree--cert"><a href="#uv-pip-tree--cert"><code>--cert</code></a> <i>file</i></dt><dd><p>PEM으로 인코딩된 CA 인증서 번들의 경로입니다.</p>
<p>지정하면 기본 인증서 소스를 재정의합니다.</p>
</dd><dt id="uv-pip-tree--color"><a href="#uv-pip-tree--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-pip-tree--config-file"><a href="#uv-pip-tree--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-tree--default-index"><a href="#uv-pip-tree--default-index"><code>--default-index</code></a> <i>default-index</i></dt><dd><p>기본 패키지 인덱스입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--index</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p><code>UV_DEFAULT_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-tree--depth"><a href="#uv-pip-tree--depth"><code>--depth</code></a>, <code>-d</code> <i>depth</i></dt><dd><p>의존성 트리의 최대 표시 깊이입니다.</p>
<p>[기본값: 255]</p></dd><dt id="uv-pip-tree--directory"><a href="#uv-pip-tree--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-tree--exclude-newer"><a href="#uv-pip-tree--exclude-newer"><code>--exclude-newer</code></a> <i>exclude-newer</i></dt><dd><p>후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p>날짜는 패키지 버전의 릴리스 날짜가 아니라 각 개별 배포 아티팩트의 업로드 시각(즉, 각 파일이 패키지 인덱스에 업로드된 시각)과 비교합니다.</p>
<p>RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)을 받습니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p><code>exclude-newer</code>를 비활성화하려면 <code>false</code>를 사용하세요.</p>
<p><code>UV_EXCLUDE_NEWER</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-tree--exclude-newer-package"><a href="#uv-pip-tree--exclude-newer-package"><code>--exclude-newer-package</code></a> <i>exclude-newer-package</i></dt><dd><p>특정 패키지에 대해 후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p><code>PACKAGE=DATE</code> 형식의 패키지와 날짜 쌍을 받습니다. 여기서 <code>DATE</code>는 RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)입니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-pip-tree--extra-index-url"><a href="#uv-pip-tree--extra-index-url"><code>--extra-index-url</code></a> <i>extra-index-url</i></dt><dd><p>(사용 중단: 대신 <code>--index</code>를 사용하세요) <code>--index-url</code>에 더해 사용할 추가 패키지 인덱스 URL입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--index-url</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--extra-index-url</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>UV_EXTRA_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-tree--find-links"><a href="#uv-pip-tree--find-links"><code>--find-links</code></a>, <code>-f</code> <i>find-links</i></dt><dd><p>레지스트리 인덱스에서 찾은 배포판 외에 후보 배포판을 검색할 위치입니다.</p>
<p>경로인 경우 대상은 최상위 수준에 wheel 파일(<code>.whl</code>) 또는 소스 배포판(예: <code>.tar.gz</code> 또는 <code>.zip</code>) 형태의 패키지를 포함하는 디렉터리여야 합니다.</p>
<p>URL인 경우 페이지는 위에서 설명한 형식을 따르는 패키지 파일 링크의 단순 목록을 포함해야 합니다.</p>
<p><code>UV_FIND_LINKS</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-tree--help"><a href="#uv-pip-tree--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-pip-tree--index"><a href="#uv-pip-tree--index"><code>--index</code></a> <i>index</i></dt><dd><p>기본 인덱스에 더해 의존성을 해석할 때 사용할 인덱스입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--default-index</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--index</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p>상대 경로를 인덱스 이름과 구분하려면 Unix에서는 <code>./</code> 또는 <code>../</code>를, Windows에서는 <code>.\\</code>, <code>..\\</code>, <code>./</code> 또는 <code>../</code>를 사용할 수 있습니다.</p>
<p><code>UV_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-tree--index-strategy"><a href="#uv-pip-tree--index-strategy"><code>--index-strategy</code></a> <i>index-strategy</i></dt><dd><p>여러 인덱스 URL에 대해 해석할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 주어진 패키지를 사용할 수 있는 첫 번째 인덱스에서 멈추고, 해석을 그 첫 번째 인덱스에 있는 것으로 제한합니다(<code>first-index</code>). 이렇게 하면 공격자가 같은 이름의 악성 패키지를 다른 인덱스에 업로드하는 &quot;의존성 혼동(dependency confusion)&quot; 공격을 방지합니다.</p>
<p><code>UV_INDEX_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>first-index</code>:  주어진 패키지 이름에 일치하는 항목을 반환하는 첫 번째 인덱스의 결과만 사용합니다.</li>
<li><code>unsafe-first-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하되, 첫 번째 인덱스의 버전을 모두 소진한 뒤 다음 인덱스로 넘어갑니다.</li>
<li><code>unsafe-best-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하고 발견된 &quot;최선의&quot; 버전을 선호합니다. 패키지 버전이 여러 인덱스에 있으면 첫 번째 인덱스의 항목만 봅니다.</li>
</ul></dd><dt id="uv-pip-tree--index-url"><a href="#uv-pip-tree--index-url"><code>--index-url</code></a>, <code>-i</code> <i>index-url</i></dt><dd><p>(사용 중단: 대신 <code>--default-index</code>를 사용하세요) Python 패키지 인덱스의 URL입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--extra-index-url</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>UV_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-tree--invert"><a href="#uv-pip-tree--invert"><code>--invert</code></a>, <code>--reverse</code></dt><dd><p>주어진 패키지의 역방향 의존성을 표시합니다. 이 플래그는 트리를 뒤집어 주어진 패키지에 의존하는 패키지를 표시합니다.</p>
</dd><dt id="uv-pip-tree--keyring-provider"><a href="#uv-pip-tree--keyring-provider"><code>--keyring-provider</code></a> <i>keyring-provider</i></dt><dd><p>인덱스 URL 인증에 <code>keyring</code> 사용을 시도합니다.</p>
<p>현재는 <code>--keyring-provider subprocess</code>만 지원하며, 이는 uv가 <code>keyring</code> CLI를 사용하여 인증을 처리하도록 구성합니다.</p>
<p>기본값은 <code>disabled</code>입니다.</p>
<p><code>UV_KEYRING_PROVIDER</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disabled</code>:  자격 증명 조회에 keyring을 사용하지 않습니다.</li>
<li><code>subprocess</code>:  자격 증명 조회에 <code>keyring</code> 명령을 사용합니다.</li>
</ul></dd><dt id="uv-pip-tree--managed-python"><a href="#uv-pip-tree--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-pip-tree--no-cache"><a href="#uv-pip-tree--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-tree--no-config"><a href="#uv-pip-tree--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-tree--no-dedupe"><a href="#uv-pip-tree--no-dedupe"><code>--no-dedupe</code></a></dt><dd><p>반복되는 의존성의 중복을 제거하지 않습니다. 일반적으로 패키지의 의존성이 이미 표시되었다면 이후에 다시 나타날 때는 의존성을 다시 표시하지 않고, 이미 표시되었음을 나타내는 (*)를 붙입니다. 이 플래그를 사용하면 그러한 중복이 반복해서 표시됩니다.</p>
</dd><dt id="uv-pip-tree--no-index"><a href="#uv-pip-tree--no-index"><code>--no-index</code></a></dt><dd><p>레지스트리 인덱스(예: PyPI)를 무시하고, 대신 직접 URL 의존성과 <code>--find-links</code>로 제공한 의존성에 의존합니다.</p>
</dd><dt id="uv-pip-tree--no-managed-python"><a href="#uv-pip-tree--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-pip-tree--no-progress"><a href="#uv-pip-tree--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-pip-tree--no-python-downloads"><a href="#uv-pip-tree--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-pip-tree--offline"><a href="#uv-pip-tree--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-pip-tree--outdated"><a href="#uv-pip-tree--outdated"><code>--outdated</code></a></dt><dd><p>트리에 있는 각 패키지의 사용 가능한 최신 버전을 표시합니다.</p>
</dd><dt id="uv-pip-tree--package"><a href="#uv-pip-tree--package"><code>--package</code></a> <i>package</i></dt><dd><p>지정한 패키지만 표시합니다.</p>
</dd><dt id="uv-pip-tree--project"><a href="#uv-pip-tree--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-tree--prune"><a href="#uv-pip-tree--prune"><code>--prune</code></a> <i>prune</i></dt><dd><p>의존성 트리의 표시에서 주어진 패키지를 가지치기합니다.</p>
</dd><dt id="uv-pip-tree--python"><a href="#uv-pip-tree--python"><code>--python</code></a>, <code>-p</code> <i>python</i></dt><dd><p>패키지를 나열할 Python 인터프리터입니다.</p>
<p>기본적으로 uv는 가상 환경의 패키지를 나열하지만, 가상 환경을 찾을 수 없으면 시스템 Python 환경의 패키지를 표시합니다.</p>
<p>Python 검색과 지원되는 요청 형식에 대한 자세한 내용은 <a href="#uv-python">uv python</a>을 참고하세요.</p>
<p><code>UV_PYTHON</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-tree--quiet"><a href="#uv-pip-tree--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-pip-tree--show-sizes"><a href="#uv-pip-tree--show-sizes"><code>--show-sizes</code></a></dt><dd><p>트리에 있는 패키지의 압축된 wheel 크기를 표시합니다.</p>
</dd><dt id="uv-pip-tree--show-version-specifiers"><a href="#uv-pip-tree--show-version-specifiers"><code>--show-version-specifiers</code></a></dt><dd><p>각 패키지에 부과된 버전 제약 조건을 표시합니다.</p>
</dd><dt id="uv-pip-tree--strict"><a href="#uv-pip-tree--strict"><code>--strict</code></a></dt><dd><p>Python 환경의 유효성을 검사하여 누락된 의존성이 있는 패키지와 기타 문제를 감지합니다.</p>
</dd><dt id="uv-pip-tree--system"><a href="#uv-pip-tree--system"><code>--system</code></a></dt><dd><p>시스템 Python 환경의 패키지를 나열합니다 [env: UV_PIP_SYSTEM_PYTHON=]</p>
<p>가상 환경의 검색을 비활성화합니다.</p>
<p>Python 검색에 대한 자세한 내용은 <a href="#uv-python">uv python</a>을 참고하세요.</p>
</dd><dt id="uv-pip-tree--system-certs"><a href="#uv-pip-tree--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-pip-tree--tls-ca-store"><a href="#uv-pip-tree--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-pip-tree--verbose"><a href="#uv-pip-tree--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

### uv pip check

설치된 패키지의 의존성이 호환되는지 확인합니다.

<h3 class="cli-reference">사용법</h3>

```
uv pip check [OPTIONS]
```

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-pip-check--allow-insecure-host"><a href="#uv-pip-check--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-check--cache-dir"><a href="#uv-pip-check--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-check--cert"><a href="#uv-pip-check--cert"><code>--cert</code></a> <i>file</i></dt><dd><p>PEM으로 인코딩된 CA 인증서 번들의 경로입니다.</p>
<p>지정하면 기본 인증서 소스를 재정의합니다.</p>
</dd><dt id="uv-pip-check--color"><a href="#uv-pip-check--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-pip-check--config-file"><a href="#uv-pip-check--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-check--directory"><a href="#uv-pip-check--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-check--help"><a href="#uv-pip-check--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-pip-check--managed-python"><a href="#uv-pip-check--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-pip-check--no-cache"><a href="#uv-pip-check--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-check--no-config"><a href="#uv-pip-check--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-check--no-managed-python"><a href="#uv-pip-check--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-pip-check--no-progress"><a href="#uv-pip-check--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-pip-check--no-python-downloads"><a href="#uv-pip-check--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-pip-check--offline"><a href="#uv-pip-check--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-pip-check--project"><a href="#uv-pip-check--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-check--python"><a href="#uv-pip-check--python"><code>--python</code></a>, <code>-p</code> <i>python</i></dt><dd><p>패키지를 확인할 Python 인터프리터입니다.</p>
<p>기본적으로 uv는 가상 환경의 패키지를 확인하지만, 가상 환경을 찾을 수 없으면 시스템 Python 환경의 패키지를 확인합니다.</p>
<p>Python 검색과 지원되는 요청 형식에 대한 자세한 내용은 <a href="#uv-python">uv python</a>을 참고하세요.</p>
<p><code>UV_PYTHON</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-pip-check--python-platform"><a href="#uv-pip-check--python-platform"><code>--python-platform</code></a> <i>python-platform</i></dt><dd><p>패키지를 확인할 때 기준이 되는 플랫폼입니다.</p>
<p>기본적으로 설치된 패키지는 현재 인터프리터의 플랫폼을 기준으로 확인합니다.</p>
<p><code>x86_64-unknown-linux-gnu</code> 또는 <code>aarch64-apple-darwin</code>처럼 대상 플랫폼을 CPU, 공급업체, 운영 체제 이름으로 설명하는 문자열인 &quot;타깃 트리플(target triple)&quot;로 나타냅니다.</p>
<p>macOS(Darwin)를 대상으로 할 때 기본 최소 버전은 <code>13.0</code>입니다. 다른 최소 버전(예: <code>14.0</code>)을 지정하려면 <code>MACOSX_DEPLOYMENT_TARGET</code>을 사용하세요.</p>
<p>iOS를 대상으로 할 때 기본 최소 버전은 <code>13.0</code>입니다. 다른 최소 버전(예: <code>14.0</code>)을 지정하려면 <code>IPHONEOS_DEPLOYMENT_TARGET</code>을 사용하세요.</p>
<p>Android를 대상으로 할 때 기본 최소 Android API 수준은 <code>24</code>입니다. 다른 최소 버전(예: <code>26</code>)을 지정하려면 <code>ANDROID_API_LEVEL</code>을 사용하세요.</p>
<p>가능한 값:</p>
<ul>
<li><code>windows</code>:  Windows의 기본 타깃인 <code>x86_64-pc-windows-msvc</code>의 별칭입니다.</li>
<li><code>linux</code>:  Linux의 기본 타깃인 <code>x86_64-unknown-linux-gnu</code>의 별칭입니다.</li>
<li><code>macos</code>:  macOS의 기본 타깃인 <code>aarch64-apple-darwin</code>의 별칭입니다.</li>
<li><code>x86_64-pc-windows-msvc</code>:  64비트 x86 Windows 타깃입니다.</li>
<li><code>aarch64-pc-windows-msvc</code>:  ARM64 Windows 타깃입니다.</li>
<li><code>i686-pc-windows-msvc</code>:  32비트 x86 Windows 타깃입니다.</li>
<li><code>x86_64-unknown-linux-gnu</code>:  x86 Linux 타깃입니다. <code>x86_64-manylinux_2_28</code>과 동일합니다.</li>
<li><code>aarch64-apple-darwin</code>:  Apple Silicon 기기에서 볼 수 있는 ARM 기반 macOS 타깃입니다.</li>
<li><code>x86_64-apple-darwin</code>:  x86 macOS 타깃입니다.</li>
<li><code>aarch64-unknown-linux-gnu</code>:  ARM64 Linux 타깃입니다. <code>aarch64-manylinux_2_28</code>과 동일합니다.</li>
<li><code>aarch64-unknown-linux-musl</code>:  ARM64 Linux 타깃입니다.</li>
<li><code>x86_64-unknown-linux-musl</code>:  <code>x86_64</code> Linux 타깃입니다.</li>
<li><code>riscv64-unknown-linux</code>:  RISCV64 Linux 타깃입니다.</li>
<li><code>x86_64-manylinux2014</code>:  <code>manylinux2014</code> 플랫폼용 <code>x86_64</code> 타깃입니다. <code>x86_64-manylinux_2_17</code>과 동일합니다.</li>
<li><code>x86_64-manylinux_2_17</code>:  <code>manylinux_2_17</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_28</code>:  <code>manylinux_2_28</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_31</code>:  <code>manylinux_2_31</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_32</code>:  <code>manylinux_2_32</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_33</code>:  <code>manylinux_2_33</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_34</code>:  <code>manylinux_2_34</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_35</code>:  <code>manylinux_2_35</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_36</code>:  <code>manylinux_2_36</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_37</code>:  <code>manylinux_2_37</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_38</code>:  <code>manylinux_2_38</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_39</code>:  <code>manylinux_2_39</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>x86_64-manylinux_2_40</code>:  <code>manylinux_2_40</code> 플랫폼용 <code>x86_64</code> 타깃입니다.</li>
<li><code>aarch64-manylinux2014</code>:  <code>manylinux2014</code> 플랫폼용 ARM64 타깃입니다. <code>aarch64-manylinux_2_17</code>과 동일합니다.</li>
<li><code>aarch64-manylinux_2_17</code>:  <code>manylinux_2_17</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_28</code>:  <code>manylinux_2_28</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_31</code>:  <code>manylinux_2_31</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_32</code>:  <code>manylinux_2_32</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_33</code>:  <code>manylinux_2_33</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_34</code>:  <code>manylinux_2_34</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_35</code>:  <code>manylinux_2_35</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_36</code>:  <code>manylinux_2_36</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_37</code>:  <code>manylinux_2_37</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_38</code>:  <code>manylinux_2_38</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_39</code>:  <code>manylinux_2_39</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-manylinux_2_40</code>:  <code>manylinux_2_40</code> 플랫폼용 ARM64 타깃입니다.</li>
<li><code>aarch64-linux-android</code>:  ARM64 Android 타깃입니다.</li>
<li><code>x86_64-linux-android</code>:  <code>x86_64</code> Android 타깃입니다.</li>
<li><code>wasm32-pyodide2024</code>:  Pyodide 2024 플랫폼을 사용하는 wasm32 타깃입니다. Python 3.12와 함께 사용하기 위한 것입니다. <a href="https://pyodide.org/en/stable/development/abi/312.html">https://pyodide.org/en/stable/development/abi/312.html</a>을 참고하세요.</li>
<li><code>wasm32-pyodide2025</code>:  Pyodide 2025 플랫폼을 사용하는 wasm32 타깃입니다. Python 3.13과 함께 사용하기 위한 것입니다. <a href="https://pyodide.org/en/stable/development/abi/313.html">https://pyodide.org/en/stable/development/abi/313.html</a>을 참고하세요.</li>
<li><code>wasm32-pyemscripten_2026_0</code>:  <code>pyemscripten_2026_0</code> 플랫폼을 사용하는 wasm32 타깃입니다. Python 3.14와 함께 사용하기 위한 것입니다. <a href="https://pyodide.org/en/stable/development/abi/314.html">https://pyodide.org/en/stable/development/abi/314.html</a>을 참고하세요.</li>
<li><code>arm64-apple-ios</code>:  iOS 기기용 ARM64 타깃입니다.</li>
<li><code>arm64-apple-ios-simulator</code>:  iOS 시뮬레이터용 ARM64 타깃입니다.</li>
<li><code>x86_64-apple-ios-simulator</code>:  iOS 시뮬레이터용 <code>x86_64</code> 타깃입니다.</li>
</ul></dd><dt id="uv-pip-check--python-version"><a href="#uv-pip-check--python-version"><code>--python-version</code></a> <i>python-version</i></dt><dd><p>패키지를 확인할 때 기준이 되는 Python 버전입니다.</p>
<p>기본적으로 설치된 패키지는 현재 인터프리터의 버전을 기준으로 확인합니다.</p>
</dd><dt id="uv-pip-check--quiet"><a href="#uv-pip-check--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-pip-check--system"><a href="#uv-pip-check--system"><code>--system</code></a></dt><dd><p>시스템 Python 환경의 패키지를 확인합니다 [env: UV_PIP_SYSTEM_PYTHON=]</p>
<p>가상 환경의 검색을 비활성화합니다.</p>
<p>Python 검색에 대한 자세한 내용은 <a href="#uv-python">uv python</a>을 참고하세요.</p>
</dd><dt id="uv-pip-check--system-certs"><a href="#uv-pip-check--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-pip-check--tls-ca-store"><a href="#uv-pip-check--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-pip-check--verbose"><a href="#uv-pip-check--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

## uv venv

가상 환경을 만듭니다.

기본적으로 작업 디렉터리에 `.venv`라는 이름의 가상 환경을 만듭니다. 다른 경로를 위치 인수로 제공할 수 있습니다.

프로젝트 안에서는 `UV_PROJECT_ENVIRONMENT` 환경 변수로 기본 환경 이름을 변경할 수 있습니다. 이는 프로젝트 루트 디렉터리에서 실행할 때만 적용됩니다.

대상 경로에 가상 환경이 있으면 제거하고 비어 있는 새 가상 환경을 만듭니다.

uv를 사용할 때는 가상 환경을 활성화할 필요가 없습니다. uv는 작업 디렉터리나 상위 디렉터리에서 (`.venv`라는 이름의) 가상 환경을 찾습니다.

<h3 class="cli-reference">사용법</h3>

```
uv venv [OPTIONS] [PATH]
```

<h3 class="cli-reference">인수</h3>

<dl class="cli-reference"><dt id="uv-venv--path"><a href="#uv-venv--path"><code>PATH</code></a></dt><dd><p>만들 가상 환경의 경로입니다.</p>
<p>기본값은 작업 디렉터리의 <code>.venv</code>입니다.</p>
<p>상대 경로는 작업 디렉터리를 기준으로 해석됩니다.</p>
</dd></dl>

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-venv--allow-existing"><a href="#uv-venv--allow-existing"><code>--allow-existing</code></a></dt><dd><p>대상 경로에 있는 기존 파일이나 디렉터리를 보존합니다.</p>
<p>기본적으로 주어진 경로가 비어 있지 않으면 <code>uv venv</code>는 오류와 함께 종료됩니다. <code>--allow-existing</code> 옵션을 사용하면 대신 경로의 내용과 관계없이, 미리 비우지 않고 주어진 경로에 씁니다.</p>
<p>경고: 기존 가상 환경과 새로 만든 가상 환경이 서로 다른 Python 인터프리터에 연결되어 있으면 이 옵션으로 인해 예기치 않은 동작이 발생할 수 있습니다.</p>
</dd><dt id="uv-venv--allow-insecure-host"><a href="#uv-venv--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-venv--cache-dir"><a href="#uv-venv--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-venv--clear"><a href="#uv-venv--clear"><code>--clear</code></a>, <code>-c</code></dt><dd><p>대상 경로에 있는 기존 파일이나 디렉터리를 제거합니다 [env: UV_VENV_CLEAR=]</p>
<p>기본적으로 주어진 경로가 비어 있지 않으면 <code>uv venv</code>는 오류와 함께 종료됩니다. <code>--clear</code> 옵션을 사용하면 대신 새 가상 환경을 만들기 전에 비어 있지 않은 경로를 비웁니다.</p>
</dd><dt id="uv-venv--color"><a href="#uv-venv--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-venv--config-file"><a href="#uv-venv--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-venv--default-index"><a href="#uv-venv--default-index"><code>--default-index</code></a> <i>default-index</i></dt><dd><p>기본 패키지 인덱스입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--index</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p><code>UV_DEFAULT_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-venv--directory"><a href="#uv-venv--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-venv--exclude-newer"><a href="#uv-venv--exclude-newer"><code>--exclude-newer</code></a> <i>exclude-newer</i></dt><dd><p>후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p>날짜는 패키지 버전의 릴리스 날짜가 아니라 각 개별 배포 아티팩트의 업로드 시각(즉, 각 파일이 패키지 인덱스에 업로드된 시각)과 비교합니다.</p>
<p>RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)을 받습니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p><code>exclude-newer</code>를 비활성화하려면 <code>false</code>를 사용하세요.</p>
<p><code>UV_EXCLUDE_NEWER</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-venv--exclude-newer-package"><a href="#uv-venv--exclude-newer-package"><code>--exclude-newer-package</code></a> <i>exclude-newer-package</i></dt><dd><p>특정 패키지에 대해 후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p><code>PACKAGE=DATE</code> 형식의 패키지와 날짜 쌍을 받습니다. 여기서 <code>DATE</code>는 RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)입니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-venv--extra-index-url"><a href="#uv-venv--extra-index-url"><code>--extra-index-url</code></a> <i>extra-index-url</i></dt><dd><p>(사용 중단: 대신 <code>--index</code>를 사용하세요) <code>--index-url</code>에 더해 사용할 추가 패키지 인덱스 URL입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--index-url</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--extra-index-url</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>UV_EXTRA_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-venv--find-links"><a href="#uv-venv--find-links"><code>--find-links</code></a>, <code>-f</code> <i>find-links</i></dt><dd><p>레지스트리 인덱스에서 찾은 배포판 외에 후보 배포판을 검색할 위치입니다.</p>
<p>경로인 경우 대상은 최상위 수준에 wheel 파일(<code>.whl</code>) 또는 소스 배포판(예: <code>.tar.gz</code> 또는 <code>.zip</code>) 형태의 패키지를 포함하는 디렉터리여야 합니다.</p>
<p>URL인 경우 페이지는 위에서 설명한 형식을 따르는 패키지 파일 링크의 단순 목록을 포함해야 합니다.</p>
<p><code>UV_FIND_LINKS</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-venv--force"><a href="#uv-venv--force"><code>--force</code></a></dt><dd><p><code>--clear</code>가 가상 환경이 아닌 디렉터리를 제거하도록 허용합니다.</p>
<p>대상 경로에 있는 모든 파일과 디렉터리가 제거됩니다.</p>
</dd><dt id="uv-venv--help"><a href="#uv-venv--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-venv--index"><a href="#uv-venv--index"><code>--index</code></a> <i>index</i></dt><dd><p>기본 인덱스에 더해 의존성을 해석할 때 사용할 인덱스입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--default-index</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--index</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p>상대 경로를 인덱스 이름과 구분하려면 Unix에서는 <code>./</code> 또는 <code>../</code>를, Windows에서는 <code>.\\</code>, <code>..\\</code>, <code>./</code> 또는 <code>../</code>를 사용할 수 있습니다.</p>
<p><code>UV_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-venv--index-strategy"><a href="#uv-venv--index-strategy"><code>--index-strategy</code></a> <i>index-strategy</i></dt><dd><p>여러 인덱스 URL에 대해 해석할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 주어진 패키지를 사용할 수 있는 첫 번째 인덱스에서 멈추고, 해석을 그 첫 번째 인덱스에 있는 것으로 제한합니다(<code>first-index</code>). 이렇게 하면 공격자가 같은 이름의 악성 패키지를 다른 인덱스에 업로드하는 &quot;의존성 혼동(dependency confusion)&quot; 공격을 방지합니다.</p>
<p><code>UV_INDEX_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>first-index</code>:  주어진 패키지 이름에 일치하는 항목을 반환하는 첫 번째 인덱스의 결과만 사용합니다.</li>
<li><code>unsafe-first-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하되, 첫 번째 인덱스의 버전을 모두 소진한 뒤 다음 인덱스로 넘어갑니다.</li>
<li><code>unsafe-best-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하고 발견된 &quot;최선의&quot; 버전을 선호합니다. 패키지 버전이 여러 인덱스에 있으면 첫 번째 인덱스의 항목만 봅니다.</li>
</ul></dd><dt id="uv-venv--index-url"><a href="#uv-venv--index-url"><code>--index-url</code></a>, <code>-i</code> <i>index-url</i></dt><dd><p>(사용 중단: 대신 <code>--default-index</code>를 사용하세요) Python 패키지 인덱스의 URL입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--extra-index-url</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>UV_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-venv--keyring-provider"><a href="#uv-venv--keyring-provider"><code>--keyring-provider</code></a> <i>keyring-provider</i></dt><dd><p>인덱스 URL 인증에 <code>keyring</code> 사용을 시도합니다.</p>
<p>현재는 <code>--keyring-provider subprocess</code>만 지원하며, 이는 uv가 <code>keyring</code> CLI를 사용하여 인증을 처리하도록 구성합니다.</p>
<p>기본값은 <code>disabled</code>입니다.</p>
<p><code>UV_KEYRING_PROVIDER</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disabled</code>:  자격 증명 조회에 keyring을 사용하지 않습니다.</li>
<li><code>subprocess</code>:  자격 증명 조회에 <code>keyring</code> 명령을 사용합니다.</li>
</ul></dd><dt id="uv-venv--link-mode"><a href="#uv-venv--link-mode"><code>--link-mode</code></a> <i>link-mode</i></dt><dd><p>전역 캐시에서 패키지를 설치할 때 사용할 방법입니다.</p>
<p>이 옵션은 시드 패키지를 설치할 때만 사용됩니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>clone</code>(Copy-on-Write라고도 함)이고, Windows에서는 <code>hardlink</code>입니다.</p>
<p>경고: 심볼릭 링크 링크 모드는 캐시와 대상 환경을 긴밀하게 결합하므로 사용을 권장하지 않습니다. 예를 들어 캐시를 비우면(<code>uv cache clean</code>) 기반이 되는 소스 파일이 제거되어 설치된 모든 패키지가 깨집니다. 심볼릭 링크는 주의해서 사용하세요.</p>
<p><code>UV_LINK_MODE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>clone</code>:  소스의 패키지를 대상으로 클론(즉, copy-on-write)합니다.</li>
<li><code>copy</code>:  소스의 패키지를 대상으로 복사합니다.</li>
<li><code>hardlink</code>:  소스의 패키지를 대상으로 하드 링크합니다.</li>
<li><code>symlink</code>:  소스의 패키지를 대상으로 심볼릭 링크합니다.</li>
</ul></dd><dt id="uv-venv--managed-python"><a href="#uv-venv--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-venv--no-cache"><a href="#uv-venv--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-venv--no-config"><a href="#uv-venv--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-venv--no-index"><a href="#uv-venv--no-index"><code>--no-index</code></a></dt><dd><p>레지스트리 인덱스(예: PyPI)를 무시하고, 대신 직접 URL 의존성과 <code>--find-links</code>로 제공한 의존성에 의존합니다.</p>
</dd><dt id="uv-venv--no-managed-python"><a href="#uv-venv--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-venv--no-progress"><a href="#uv-venv--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-venv--no-project"><a href="#uv-venv--no-project"><code>--no-project</code></a>, <code>--no-workspace</code></dt><dd><p>프로젝트나 워크스페이스를 검색하지 않습니다.</p>
<p>기본적으로 uv는 가상 환경의 기본 경로를 결정하고 Python 버전 제약 조건이 있는지 확인하기 위해 현재 디렉터리나 상위 디렉터리에서 프로젝트를 검색합니다.</p>
<p><code>UV_NO_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-venv--no-python-downloads"><a href="#uv-venv--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-venv--offline"><a href="#uv-venv--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-venv--project"><a href="#uv-venv--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-venv--prompt"><a href="#uv-venv--prompt"><code>--prompt</code></a> <i>prompt</i></dt><dd><p>가상 환경에 사용할 다른 프롬프트 접두사를 지정합니다.</p>
<p>기본적으로 프롬프트는 <code>uv venv</code>에 경로를 제공했는지에 따라 달라집니다. 제공한 경우(예: <code>uv venv project</code>) 프롬프트는 디렉터리 이름으로 설정됩니다. 제공하지 않은 경우(<code>uv venv</code>) 프롬프트는 현재 디렉터리의 이름으로 설정됩니다.</p>
<p>&quot;.&quot;을 제공하면 <code>uv venv</code>에 경로를 제공했는지와 관계없이 현재 디렉터리 이름을 사용합니다.</p>
</dd><dt id="uv-venv--python"><a href="#uv-venv--python"><code>--python</code></a>, <code>-p</code> <i>python</i></dt><dd><p>가상 환경에 사용할 Python 인터프리터입니다.</p>
<p>가상 환경을 만드는 동안 uv는 가상 환경에서 Python 인터프리터를 찾지 않습니다.</p>
<p>Python 검색과 지원되는 요청 형식에 대한 자세한 내용은 <a href="#uv-python">uv python</a>을 참고하세요.</p>
<p><code>UV_PYTHON</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-venv--quiet"><a href="#uv-venv--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-venv--refresh"><a href="#uv-venv--refresh"><code>--refresh</code></a></dt><dd><p>캐시된 모든 데이터를 새로 고칩니다.</p>
</dd><dt id="uv-venv--refresh-package"><a href="#uv-venv--refresh-package"><code>--refresh-package</code></a> <i>refresh-package</i></dt><dd><p>특정 패키지의 캐시된 데이터를 새로 고칩니다.</p>
</dd><dt id="uv-venv--relocatable"><a href="#uv-venv--relocatable"><code>--relocatable</code></a></dt><dd><p>가상 환경을 재배치할 수 있게 만듭니다 [env: UV_VENV_RELOCATABLE=]</p>
<p>재배치할 수 있는 가상 환경은 연결된 진입점과 활성화 스크립트를 무효화하지 않고 옮기거나 재배포할 수 있습니다.</p>
<p>이는 표준 <code>console_scripts</code>와 <code>gui_scripts</code>에 대해서만 보장됩니다. 다른 스크립트는 일반적인 <code>#!python[w]</code> 셔뱅과 함께 제공되면 조정될 수 있으며, 바이너리는 그대로 둡니다.</p>
<p>환경을 재배치할 수 있게 만들면(절대 경로가 아니라 상대 경로를 쓰는 방식) 그 결과로 진입점과 스크립트 자체는 재배치할 수 <em>없게</em> 됩니다. 즉, 진입점과 스크립트는 환경 자체를 기준으로 한 상대 경로를 참조하므로 환경 밖의 위치로 복사하면 작동하지 않습니다.</p>
</dd><dt id="uv-venv--seed"><a href="#uv-venv--seed"><code>--seed</code></a></dt><dd><p>시드 패키지(<code>pip</code>, <code>setuptools</code>, <code>wheel</code> 중 하나 이상)를 가상 환경에 설치합니다 [env: UV_VENV_SEED=]</p>
<p><code>setuptools</code>와 <code>wheel</code>은 Python 3.12 이상의 환경에는 포함되지 않습니다.</p>
</dd><dt id="uv-venv--system-certs"><a href="#uv-venv--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-venv--system-site-packages"><a href="#uv-venv--system-site-packages"><code>--system-site-packages</code></a></dt><dd><p>가상 환경에 시스템 site packages 디렉터리에 대한 접근 권한을 부여합니다.</p>
<p><code>pip</code>와 달리 <code>--system-site-packages</code>로 가상 환경을 만들면 uv는 <code>uv pip list</code>나 <code>uv pip install</code> 같은 명령을 실행할 때 시스템 site packages를 고려하지 <em>않습니다</em>. <code>--system-site-packages</code> 플래그는 런타임에 가상 환경이 시스템 site packages 디렉터리에 접근할 수 있게 하지만, uv 명령의 동작에는 영향을 미치지 않습니다.</p>
</dd><dt id="uv-venv--tls-ca-store"><a href="#uv-venv--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-venv--verbose"><a href="#uv-venv--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

## uv build

Python 패키지를 소스 배포판과 wheel로 빌드합니다.

`uv build`는 디렉터리나 소스 배포판의 경로를 받으며, 기본값은 현재 작업 디렉터리입니다.

기본적으로 디렉터리를 전달하면 `uv build`는 소스 디렉터리에서 소스 배포판("sdist")을 빌드하고, 그 소스 배포판에서 바이너리 배포판("wheel")을 빌드합니다.

소스 배포판만 빌드하려면 `uv build --sdist`를, 바이너리 배포판만 빌드하려면 `uv build --wheel`을, 두 배포판을 모두 소스에서 빌드하려면 `uv build --sdist --wheel`을 사용할 수 있습니다.

소스 배포판을 전달하면 `uv build --wheel`은 그 소스 배포판에서 wheel을 빌드합니다.

<h3 class="cli-reference">사용법</h3>

```
uv build [OPTIONS] [SRC]
```

<h3 class="cli-reference">인수</h3>

<dl class="cli-reference"><dt id="uv-build--src"><a href="#uv-build--src"><code>SRC</code></a></dt><dd><p>배포판을 빌드할 디렉터리 또는 wheel로 빌드할 소스 배포판 아카이브입니다.</p>
<p>기본값은 현재 작업 디렉터리입니다.</p>
</dd></dl>

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-build--all-packages"><a href="#uv-build--all-packages"><code>--all-packages</code></a>, <code>--all</code></dt><dd><p>워크스페이스의 모든 패키지를 빌드합니다.</p>
<p>워크스페이스는 제공된 소스 디렉터리에서 검색되며, 소스 디렉터리를 제공하지 않으면 현재 디렉터리에서 검색됩니다.</p>
<p>워크스페이스 멤버가 존재하지 않으면 uv는 오류와 함께 종료됩니다.</p>
</dd><dt id="uv-build--allow-insecure-host"><a href="#uv-build--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-build--build-constraints"><a href="#uv-build--build-constraints"><code>--build-constraints</code></a>, <code>--build-constraint</code>, <code>-b</code> <i>build-constraints</i></dt><dd><p>배포판을 빌드할 때 주어진 요구 사항 파일을 사용하여 빌드 의존성을 제한합니다 [env: <code>UV_BUILD_CONSTRAINT</code>=]</p>
<p>제약 조건 파일은 설치되는 빌드 의존성의 <em>버전</em>만 제어하는 <code>requirements.txt</code> 형태의 파일입니다. 그러나 제약 조건 파일에 패키지를 포함해도 그 자체로 패키지가 포함되지는 <em>않습니다</em>.</p>
</dd><dt id="uv-build--cache-dir"><a href="#uv-build--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-build--clear"><a href="#uv-build--clear"><code>--clear</code></a></dt><dd><p>빌드하기 전에 출력 디렉터리를 비워 오래된 아티팩트를 제거합니다.</p>
</dd><dt id="uv-build--color"><a href="#uv-build--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-build--config-file"><a href="#uv-build--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-build--config-setting"><a href="#uv-build--config-setting"><code>--config-setting</code></a>, <code>--config-settings</code>, <code>-C</code> <i>config-setting</i></dt><dd><p>PEP 517 빌드 백엔드에 전달할 설정으로, <code>KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-build--config-settings-package"><a href="#uv-build--config-settings-package"><code>--config-settings-package</code></a>, <code>--config-settings-package</code> <i>config-settings-package</i></dt><dd><p>특정 패키지의 PEP 517 빌드 백엔드에 전달할 설정으로, <code>PACKAGE:KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-build--default-index"><a href="#uv-build--default-index"><code>--default-index</code></a> <i>default-index</i></dt><dd><p>기본 패키지 인덱스입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--index</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p><code>UV_DEFAULT_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-build--directory"><a href="#uv-build--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-build--exclude-newer"><a href="#uv-build--exclude-newer"><code>--exclude-newer</code></a> <i>exclude-newer</i></dt><dd><p>후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p>날짜는 패키지 버전의 릴리스 날짜가 아니라 각 개별 배포 아티팩트의 업로드 시각(즉, 각 파일이 패키지 인덱스에 업로드된 시각)과 비교합니다.</p>
<p>RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)을 받습니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p><code>exclude-newer</code>를 비활성화하려면 <code>false</code>를 사용하세요.</p>
<p><code>UV_EXCLUDE_NEWER</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-build--exclude-newer-package"><a href="#uv-build--exclude-newer-package"><code>--exclude-newer-package</code></a> <i>exclude-newer-package</i></dt><dd><p>특정 패키지에 대해 후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p><code>PACKAGE=DATE</code> 형식의 패키지와 날짜 쌍을 받습니다. 여기서 <code>DATE</code>는 RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)입니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-build--extra-index-url"><a href="#uv-build--extra-index-url"><code>--extra-index-url</code></a> <i>extra-index-url</i></dt><dd><p>(사용 중단: 대신 <code>--index</code>를 사용하세요) <code>--index-url</code>에 더해 사용할 추가 패키지 인덱스 URL입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--index-url</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--extra-index-url</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>UV_EXTRA_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-build--find-links"><a href="#uv-build--find-links"><code>--find-links</code></a>, <code>-f</code> <i>find-links</i></dt><dd><p>레지스트리 인덱스에서 찾은 배포판 외에 후보 배포판을 검색할 위치입니다.</p>
<p>경로인 경우 대상은 최상위 수준에 wheel 파일(<code>.whl</code>) 또는 소스 배포판(예: <code>.tar.gz</code> 또는 <code>.zip</code>) 형태의 패키지를 포함하는 디렉터리여야 합니다.</p>
<p>URL인 경우 페이지는 위에서 설명한 형식을 따르는 패키지 파일 링크의 단순 목록을 포함해야 합니다.</p>
<p><code>UV_FIND_LINKS</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-build--force-pep517"><a href="#uv-build--force-pep517"><code>--force-pep517</code></a></dt><dd><p>항상 PEP 517을 통해 빌드하며, uv 빌드 백엔드의 빠른 경로를 사용하지 않습니다.</p>
<p>기본적으로 uv는 uv 빌드 백엔드를 사용하는 패키지에 대해 PEP 517 빌드 환경을 만들지 않고, 빌드 백엔드를 직접 호출하는 빠른 경로를 사용합니다. 이 옵션은 항상 PEP 517을 사용하도록 강제합니다.</p>
</dd><dt id="uv-build--fork-strategy"><a href="#uv-build--fork-strategy"><code>--fork-strategy</code></a> <i>fork-strategy</i></dt><dd><p>Python 버전과 플랫폼에 걸쳐 주어진 패키지의 여러 버전을 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 지원되는 각 Python 버전(<code>requires-python</code>)에 대해 각 패키지의 최신 버전을 선택하도록 최적화하면서, 플랫폼에 걸쳐 선택되는 버전의 수를 최소화합니다.</p>
<p><code>fewest</code>에서는 uv가 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환되는 이전 버전을 선호하여 각 패키지에 대해 선택되는 버전의 수를 최소화합니다.</p>
<p><code>UV_FORK_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>fewest</code>:  각 패키지에 대해 가장 적은 수의 버전을 선택하도록 최적화합니다. 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환된다면 이전 버전을 선호할 수 있습니다.</li>
<li><code>requires-python</code>:  지원되는 각 Python 버전에 대해 각 패키지의 지원되는 최신 버전을 선택하도록 최적화합니다.</li>
</ul></dd><dt id="uv-build--help"><a href="#uv-build--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-build--index"><a href="#uv-build--index"><code>--index</code></a> <i>index</i></dt><dd><p>기본 인덱스에 더해 의존성을 해석할 때 사용할 인덱스입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--default-index</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--index</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p>상대 경로를 인덱스 이름과 구분하려면 Unix에서는 <code>./</code> 또는 <code>../</code>를, Windows에서는 <code>.\\</code>, <code>..\\</code>, <code>./</code> 또는 <code>../</code>를 사용할 수 있습니다.</p>
<p><code>UV_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-build--index-strategy"><a href="#uv-build--index-strategy"><code>--index-strategy</code></a> <i>index-strategy</i></dt><dd><p>여러 인덱스 URL에 대해 해석할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 주어진 패키지를 사용할 수 있는 첫 번째 인덱스에서 멈추고, 해석을 그 첫 번째 인덱스에 있는 것으로 제한합니다(<code>first-index</code>). 이렇게 하면 공격자가 같은 이름의 악성 패키지를 다른 인덱스에 업로드하는 &quot;의존성 혼동(dependency confusion)&quot; 공격을 방지합니다.</p>
<p><code>UV_INDEX_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>first-index</code>:  주어진 패키지 이름에 일치하는 항목을 반환하는 첫 번째 인덱스의 결과만 사용합니다.</li>
<li><code>unsafe-first-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하되, 첫 번째 인덱스의 버전을 모두 소진한 뒤 다음 인덱스로 넘어갑니다.</li>
<li><code>unsafe-best-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하고 발견된 &quot;최선의&quot; 버전을 선호합니다. 패키지 버전이 여러 인덱스에 있으면 첫 번째 인덱스의 항목만 봅니다.</li>
</ul></dd><dt id="uv-build--index-url"><a href="#uv-build--index-url"><code>--index-url</code></a>, <code>-i</code> <i>index-url</i></dt><dd><p>(사용 중단: 대신 <code>--default-index</code>를 사용하세요) Python 패키지 인덱스의 URL입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--extra-index-url</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>UV_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-build--keyring-provider"><a href="#uv-build--keyring-provider"><code>--keyring-provider</code></a> <i>keyring-provider</i></dt><dd><p>인덱스 URL 인증에 <code>keyring</code> 사용을 시도합니다.</p>
<p>현재는 <code>--keyring-provider subprocess</code>만 지원하며, 이는 uv가 <code>keyring</code> CLI를 사용하여 인증을 처리하도록 구성합니다.</p>
<p>기본값은 <code>disabled</code>입니다.</p>
<p><code>UV_KEYRING_PROVIDER</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disabled</code>:  자격 증명 조회에 keyring을 사용하지 않습니다.</li>
<li><code>subprocess</code>:  자격 증명 조회에 <code>keyring</code> 명령을 사용합니다.</li>
</ul></dd><dt id="uv-build--link-mode"><a href="#uv-build--link-mode"><code>--link-mode</code></a> <i>link-mode</i></dt><dd><p>전역 캐시에서 패키지를 설치할 때 사용할 방법입니다.</p>
<p>이 옵션은 소스 배포판을 빌드할 때만 사용됩니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>clone</code>(Copy-on-Write라고도 함)이고, Windows에서는 <code>hardlink</code>입니다.</p>
<p>경고: 심볼릭 링크 링크 모드는 캐시와 대상 환경을 긴밀하게 결합하므로 사용을 권장하지 않습니다. 예를 들어 캐시를 비우면(<code>uv cache clean</code>) 기반이 되는 소스 파일이 제거되어 설치된 모든 패키지가 깨집니다. 심볼릭 링크는 주의해서 사용하세요.</p>
<p><code>UV_LINK_MODE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>clone</code>:  소스의 패키지를 대상으로 클론(즉, copy-on-write)합니다.</li>
<li><code>copy</code>:  소스의 패키지를 대상으로 복사합니다.</li>
<li><code>hardlink</code>:  소스의 패키지를 대상으로 하드 링크합니다.</li>
<li><code>symlink</code>:  소스의 패키지를 대상으로 심볼릭 링크합니다.</li>
</ul></dd><dt id="uv-build--managed-python"><a href="#uv-build--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-build--no-binary"><a href="#uv-build--no-binary"><code>--no-binary</code></a></dt><dd><p>미리 빌드된 wheel을 설치하지 않습니다.</p>
<p>주어진 패키지는 소스에서 빌드되어 설치됩니다. 리졸버는 가능한 경우 패키지 메타데이터를 추출하기 위해 여전히 미리 빌드된 wheel을 사용합니다.</p>
<p><code>UV_NO_BINARY</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-build--no-binary-package"><a href="#uv-build--no-binary-package"><code>--no-binary-package</code></a> <i>no-binary-package</i></dt><dd><p>특정 패키지에 대해 미리 빌드된 wheel을 설치하지 않습니다 [env: <code>UV_NO_BINARY_PACKAGE</code>=]</p>
<p>패키지 이름은 환경과 구성의 목록에 추가됩니다. 그 목록과 명령줄에서 앞서 지정한 패키지 이름을 지우려면 <code>:none:</code>을 사용하세요.</p>
</dd><dt id="uv-build--no-build"><a href="#uv-build--no-build"><code>--no-build</code></a></dt><dd><p>소스 배포판을 빌드하지 않습니다.</p>
<p>활성화하면 uv는 이전에 빌드한 소스 배포판의 캐시된 wheel을 재사용하지만, 소스 배포판을 빌드해야 하는 작업은 오류와 함께 종료됩니다. 워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다. 또한 uv는 편집 가능한 요구 사항도 계속 빌드하며, 해당 빌드 백엔드는 임의의 Python 코드를 실행할 수 있습니다.</p>
<p><code>UV_NO_BUILD</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-build--no-build-isolation"><a href="#uv-build--no-build-isolation"><code>--no-build-isolation</code></a></dt><dd><p>소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
<p><code>UV_NO_BUILD_ISOLATION</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-build--no-build-isolation-package"><a href="#uv-build--no-build-isolation-package"><code>--no-build-isolation-package</code></a> <i>no-build-isolation-package</i></dt><dd><p>특정 패키지의 소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 해당 패키지의 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
</dd><dt id="uv-build--no-build-logs"><a href="#uv-build--no-build-logs"><code>--no-build-logs</code></a></dt><dd><p>빌드 백엔드의 로그를 숨깁니다.</p>
</dd><dt id="uv-build--no-build-package"><a href="#uv-build--no-build-package"><code>--no-build-package</code></a> <i>no-build-package</i></dt><dd><p>특정 패키지의 소스 배포판을 빌드하지 않습니다 [env: <code>UV_NO_BUILD_PACKAGE</code>=]</p>
<p>워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다.</p>
<p>패키지 이름은 환경과 구성의 목록에 추가됩니다. 그 목록과 명령줄에서 앞서 지정한 패키지 이름을 지우려면 <code>:none:</code>을 사용하세요.</p>
</dd><dt id="uv-build--no-cache"><a href="#uv-build--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-build--no-config"><a href="#uv-build--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-build--no-create-gitignore"><a href="#uv-build--no-create-gitignore"><code>--no-create-gitignore</code></a></dt><dd><p>출력 디렉터리에 <code>.gitignore</code> 파일을 만들지 않습니다.</p>
<p>기본적으로 uv는 빌드 아티팩트를 버전 관리에서 제외하기 위해 출력 디렉터리에 <code>.gitignore</code> 파일을 만듭니다. 이 플래그를 사용하면 파일이 생략됩니다.</p>
</dd><dt id="uv-build--no-index"><a href="#uv-build--no-index"><code>--no-index</code></a></dt><dd><p>레지스트리 인덱스(예: PyPI)를 무시하고, 대신 직접 URL 의존성과 <code>--find-links</code>로 제공한 의존성에 의존합니다.</p>
</dd><dt id="uv-build--no-managed-python"><a href="#uv-build--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-build--no-progress"><a href="#uv-build--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-build--no-python-downloads"><a href="#uv-build--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-build--no-require-build-hashes"><a href="#uv-build--no-require-build-hashes"><code>--no-require-build-hashes</code></a></dt><dd><p>모든 빌드 의존성에 해시를 요구하지는 않습니다.</p>
</dd><dt id="uv-build--no-sources"><a href="#uv-build--no-sources"><code>--no-sources</code></a></dt><dd><p>의존성을 해석할 때 <code>tool.uv.sources</code> 테이블을 무시합니다. 워크스페이스, Git, URL 또는 로컬 경로 소스를 사용하는 대신 표준을 준수하는 게시 가능한 패키지 메타데이터를 기준으로 잠그는 데 사용합니다.</p>
<p><code>UV_NO_SOURCES</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-build--no-sources-package"><a href="#uv-build--no-sources-package"><code>--no-sources-package</code></a> <i>no-sources-package</i></dt><dd><p>지정한 패키지에 대해 <code>tool.uv.sources</code> 테이블의 소스를 사용하지 않습니다 [env: <code>UV_NO_SOURCES_PACKAGE</code>=]</p>
</dd><dt id="uv-build--no-verify-hashes"><a href="#uv-build--no-verify-hashes"><code>--no-verify-hashes</code></a></dt><dd><p>요구 사항 파일의 해시 검증을 비활성화합니다.</p>
<p>기본적으로 uv는 요구 사항 파일에 있는 해시를 검증하지만, 모든 요구 사항에 연결된 해시가 있을 것을 요구하지는 않습니다. 해시 검증을 강제하려면 <code>--require-hashes</code>를 사용하세요.</p>
<p><code>UV_NO_VERIFY_HASHES</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-build--offline"><a href="#uv-build--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-build--out-dir"><a href="#uv-build--out-dir"><code>--out-dir</code></a>, <code>-o</code> <i>out-dir</i></dt><dd><p>배포판을 쓸 출력 디렉터리입니다.</p>
<p>기본값은 소스 디렉터리 안의 <code>dist</code> 하위 디렉터리 또는 소스 배포판 아카이브가 있는 디렉터리입니다.</p>
</dd><dt id="uv-build--package"><a href="#uv-build--package"><code>--package</code></a> <i>package</i></dt><dd><p>워크스페이스의 특정 패키지를 빌드합니다.</p>
<p>워크스페이스는 제공된 소스 디렉터리에서 검색되며, 소스 디렉터리를 제공하지 않으면 현재 디렉터리에서 검색됩니다.</p>
<p>워크스페이스 멤버가 존재하지 않으면 uv는 오류와 함께 종료됩니다.</p>
</dd><dt id="uv-build--prerelease"><a href="#uv-build--prerelease"><code>--prerelease</code></a> <i>prerelease</i></dt><dd><p>사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 안정 버전 후보를 선호하며, 활성 제약 조건을 충족하는 모든 안정 버전 후보가 거부된 뒤에만 사전 릴리스로 대체합니다(<code>if-necessary</code>).</p>
<p><code>UV_PRERELEASE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disallow</code>:  모든 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>allow</code>:  모든 사전 릴리스 버전을 허용합니다.</li>
<li><code>if-necessary</code>:  안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다.</li>
<li><code>explicit</code>:  명시적인 사전 릴리스 지정자가 있는 직접 관리하는(first-party) 패키지에 대해 안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다. 다른 모든 패키지에는 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>if-necessary-or-explicit</code>:  <code>if-necessary</code>의 사용 중단된 별칭입니다.</li>
</ul></dd><dt id="uv-build--prerelease-package"><a href="#uv-build--prerelease-package"><code>--prerelease-package</code></a> <i>prerelease-package</i></dt><dd><p>특정 패키지의 사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p><code>PACKAGE=MODE</code> 형식의 패키지와 모드 쌍을 받습니다. 여기서 <code>MODE</code>는 <code>--prerelease</code>가 받는 모든 값입니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-build--project"><a href="#uv-build--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-build--python"><a href="#uv-build--python"><code>--python</code></a>, <code>-p</code> <i>python</i></dt><dd><p>빌드 환경에 사용할 Python 인터프리터입니다.</p>
<p>기본적으로 빌드는 격리된 가상 환경에서 실행됩니다. 검색된 인터프리터는 이러한 환경을 만드는 데 사용되며, 플랫폼에 따라 심볼릭 링크로 연결되거나 복사됩니다.</p>
<p>지원되는 요청 형식을 보려면 <a href="#uv-python">uv python</a>을 참고하세요.</p>
<p><code>UV_PYTHON</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-build--quiet"><a href="#uv-build--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-build--refresh"><a href="#uv-build--refresh"><code>--refresh</code></a></dt><dd><p>캐시된 모든 데이터를 새로 고칩니다.</p>
</dd><dt id="uv-build--refresh-package"><a href="#uv-build--refresh-package"><code>--refresh-package</code></a> <i>refresh-package</i></dt><dd><p>특정 패키지의 캐시된 데이터를 새로 고칩니다.</p>
</dd><dt id="uv-build--require-build-hashes"><a href="#uv-build--require-build-hashes"><code>--require-build-hashes</code></a></dt><dd><p>모든 빌드 의존성에 해시를 요구합니다.</p>
<p>해시는 <code>tool.uv.build-constraint-dependencies</code> 또는 <code>build-system.requires</code>의 URL 프래그먼트(예: <code>#sha256=...</code>)로 제공할 수 있습니다. 런타임 의존성에는 해시를 요구하지 않습니다.</p>
<p>이 옵션은 <code>--require-hashes</code>와 별개입니다. 그 옵션은 <code>uv pip</code> 설치에서는 런타임 요구 사항에 적용되고, <code>uv build</code>에서는 명령줄 빌드 제약 조건에 적용됩니다.</p>
<p>번들로 포함된 <code>uv_build</code> 백엔드는 uv 실행 파일의 일부이므로 uv가 이를 사용할 때는 해시가 필요하지 않습니다. 빌드 격리를 비활성화하면 빌드 의존성이 이미 설치되어 있어야 하며 그 해시는 확인하지 않습니다.</p>
</dd><dt id="uv-build--require-hashes"><a href="#uv-build--require-hashes"><code>--require-hashes</code></a></dt><dd><p>각 요구 사항에 일치하는 해시를 요구합니다.</p>
<p>기본적으로 uv는 요구 사항 파일에 있는 해시를 검증하지만, 모든 요구 사항에 연결된 해시가 있을 것을 요구하지는 않습니다.</p>
<p><code>--require-hashes</code>를 활성화하면 <em>모든</em> 요구 사항에 해시 또는 해시 집합이 포함되어야 하며, <em>모든</em> 요구 사항을 정확한 버전(예: <code>==1.0.0</code>)으로 고정하거나 직접 URL로 지정해야 합니다.</p>
<p>모든 빌드 의존성에 해시를 요구하려면 <code>--require-build-hashes</code>를 사용하세요.</p>
<p>해시 확인 모드에는 다음과 같은 여러 추가 제약이 있습니다.</p>
<ul>
<li>Git 의존성은 지원하지 않습니다. - 편집 가능한 설치는 지원하지 않습니다. - 로컬 의존성은 디렉터리가 아니라 특정 wheel(<code>.whl</code>) 또는 소스 아카이브(<code>.zip</code>, <code>.tar.gz</code>)를 가리키는 경우가 아니면 지원하지 않습니다.</li>
</ul>
<p><code>UV_REQUIRE_HASHES</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-build--resolution"><a href="#uv-build--resolution"><code>--resolution</code></a> <i>resolution</i></dt><dd><p>주어진 패키지 요구 사항에 대해 호환되는 여러 버전 중에서 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 각 패키지의 호환되는 최신 버전을 사용합니다(<code>highest</code>).</p>
<p><code>UV_RESOLUTION</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>highest</code>:  각 패키지의 호환되는 가장 높은 버전으로 해석합니다.</li>
<li><code>lowest</code>:  각 패키지의 호환되는 가장 낮은 버전으로 해석합니다.</li>
<li><code>lowest-direct</code>:  직접 의존성은 호환되는 가장 낮은 버전으로, 전이 의존성은 호환되는 가장 높은 버전으로 해석합니다.</li>
</ul></dd><dt id="uv-build--sdist"><a href="#uv-build--sdist"><code>--sdist</code></a></dt><dd><p>주어진 디렉터리에서 소스 배포판(&quot;sdist&quot;)을 빌드합니다.</p>
</dd><dt id="uv-build--system-certs"><a href="#uv-build--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-build--tls-ca-store"><a href="#uv-build--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-build--upgrade"><a href="#uv-build--upgrade"><code>--upgrade</code></a>, <code>-U</code></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 패키지 업그레이드를 허용합니다. <code>--refresh</code>를 함께 적용합니다.</p>
</dd><dt id="uv-build--upgrade-group"><a href="#uv-build--upgrade-group"><code>--upgrade-group</code></a> <i>upgrade-group</i></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 의존성 그룹에 있는 모든 패키지의 업그레이드를 허용합니다.</p>
</dd><dt id="uv-build--upgrade-package"><a href="#uv-build--upgrade-package"><code>--upgrade-package</code></a>, <code>-P</code> <i>upgrade-package</i></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 특정 패키지의 업그레이드를 허용합니다. <code>--refresh-package</code>를 함께 적용합니다.</p>
</dd><dt id="uv-build--verbose"><a href="#uv-build--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd><dt id="uv-build--wheel"><a href="#uv-build--wheel"><code>--wheel</code></a></dt><dd><p>주어진 디렉터리에서 바이너리 배포판(&quot;wheel&quot;)을 빌드합니다.</p>
</dd></dl>

## uv publish

배포판을 인덱스에 업로드합니다.

<h3 class="cli-reference">사용법</h3>

```
uv publish [OPTIONS] [FILES]...
```

<h3 class="cli-reference">인수</h3>

<dl class="cli-reference"><dt id="uv-publish--files"><a href="#uv-publish--files"><code>FILES</code></a></dt><dd><p>업로드할 파일의 경로입니다. glob 표현식을 받습니다.</p>
<p>기본값은 <code>dist</code> 디렉터리입니다. wheel과 소스 배포판 및 그 증명만 선택하고 다른 파일은 무시합니다.</p>
</dd></dl>

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-publish--allow-insecure-host"><a href="#uv-publish--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-publish--cache-dir"><a href="#uv-publish--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-publish--check-url"><a href="#uv-publish--check-url"><code>--check-url</code></a> <i>check-url</i></dt><dd><p>중복 업로드를 건너뛰기 위해 인덱스 URL에서 기존 파일을 확인합니다.</p>
<p>이 옵션을 사용하면 전체가 아닌 일부 파일만 업로드된 뒤 실패한 게시를 다시 시도할 수 있으며, 같은 파일을 병렬로 업로드하여 발생하는 오류도 처리합니다.</p>
<p>업로드하기 전에 인덱스를 확인합니다. 정확히 같은 파일이 인덱스에 이미 있으면 그 파일은 업로드하지 않습니다. 업로드 중에 오류가 발생하면 동일한 파일이 병렬로 두 번 업로드된 경우를 처리하기 위해 인덱스를 다시 확인합니다.</p>
<p>정확한 동작은 인덱스에 따라 다릅니다. PyPI에 업로드할 때는 <code>--check-url</code> 없이도 같은 파일의 업로드가 성공하지만, 대부분의 다른 인덱스에서는 오류가 발생합니다.</p>
<p>인덱스는 지원되는 해시(SHA-256, SHA-384 또는 SHA-512) 중 하나를 제공해야 합니다.</p>
<p><code>UV_PUBLISH_CHECK_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-publish--color"><a href="#uv-publish--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-publish--config-file"><a href="#uv-publish--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-publish--directory"><a href="#uv-publish--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-publish--dry-run"><a href="#uv-publish--dry-run"><code>--dry-run</code></a></dt><dd><p>파일을 업로드하지 않고 모의 실행을 수행합니다.</p>
<p>이 명령은 배포판 메타데이터를 로컬에서 확인하고, <code>--check-url</code> 또는 <code>--index</code>를 지정하면 기존 파일이 있는지 확인하지만, 파일을 업로드하지는 않습니다.</p>
</dd><dt id="uv-publish--help"><a href="#uv-publish--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-publish--index"><a href="#uv-publish--index"><code>--index</code></a> <i>index</i></dt><dd><p>게시에 사용할 구성 내 인덱스의 이름입니다.</p>
<p>인덱스에는 <code>publish-url</code> 설정이 있어야 합니다. 예를 들면 다음과 같습니다.</p>
<pre><code class="language-toml">[[tool.uv.index]]
name = &quot;pypi&quot;
url = &quot;https://pypi.org/simple&quot;
publish-url = &quot;https://upload.pypi.org/legacy/&quot;
</code></pre>
<p>인덱스 <code>url</code>은 중복 업로드를 건너뛰기 위해 기존 파일을 확인하는 데 사용됩니다.</p>
<p>이 설정을 사용하면 다음 두 호출은 동일합니다.</p>
<pre><code class="language-shell">uv publish --index pypi
uv publish --publish-url https://upload.pypi.org/legacy/ --check-url https://pypi.org/simple
</code></pre>
<p><code>UV_PUBLISH_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-publish--keyring-provider"><a href="#uv-publish--keyring-provider"><code>--keyring-provider</code></a> <i>keyring-provider</i></dt><dd><p>원격 요구 사항 파일의 인증에 <code>keyring</code> 사용을 시도합니다.</p>
<p>현재는 <code>--keyring-provider subprocess</code>만 지원하며, 이는 uv가 <code>keyring</code> CLI를 사용하여 인증을 처리하도록 구성합니다.</p>
<p>기본값은 <code>disabled</code>입니다.</p>
<p><code>UV_KEYRING_PROVIDER</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disabled</code>:  자격 증명 조회에 keyring을 사용하지 않습니다.</li>
<li><code>subprocess</code>:  자격 증명 조회에 <code>keyring</code> 명령을 사용합니다.</li>
</ul></dd><dt id="uv-publish--managed-python"><a href="#uv-publish--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-publish--no-attestations"><a href="#uv-publish--no-attestations"><code>--no-attestations</code></a></dt><dd><p>기존 증명 파일을 포함하여 증명을 생성하거나 업로드하지 않습니다.</p>
<p><code>UV_PUBLISH_NO_ATTESTATIONS</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-publish--no-cache"><a href="#uv-publish--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-publish--no-config"><a href="#uv-publish--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-publish--no-managed-python"><a href="#uv-publish--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-publish--no-progress"><a href="#uv-publish--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-publish--no-python-downloads"><a href="#uv-publish--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-publish--password"><a href="#uv-publish--password"><code>--password</code></a>, <code>-p</code> <i>password</i></dt><dd><p>업로드에 사용할 비밀번호입니다.</p>
<p><code>UV_PUBLISH_PASSWORD</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-publish--project"><a href="#uv-publish--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-publish--publish-url"><a href="#uv-publish--publish-url"><code>--publish-url</code></a> <i>publish-url</i></dt><dd><p>업로드 엔드포인트의 URL입니다(인덱스 URL이 아닙니다).</p>
<p>일반적으로 인덱스 접근(예: <code>https:://.../simple</code>)과 인덱스 업로드에는 서로 다른 URL을 사용합니다.</p>
<p>기본값은 PyPI의 게시 URL(<a href="https://upload.pypi.org/legacy/">https://upload.pypi.org/legacy/</a>)입니다.</p>
<p><code>UV_PUBLISH_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-publish--quiet"><a href="#uv-publish--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-publish--system-certs"><a href="#uv-publish--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-publish--tls-ca-store"><a href="#uv-publish--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-publish--token"><a href="#uv-publish--token"><code>--token</code></a>, <code>-t</code> <i>token</i></dt><dd><p>업로드에 사용할 토큰입니다.</p>
<p>토큰을 사용하는 것은 <code>--username</code>으로 <code>__token__</code>을, <code>--password</code>로 토큰을 전달하는 것과 동일합니다.</p>
<p><code>UV_PUBLISH_TOKEN</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-publish--trusted-publishing"><a href="#uv-publish--trusted-publishing"><code>--trusted-publishing</code></a> <i>trusted-publishing</i></dt><dd><p>신뢰할 수 있는 게시(trusted publishing)를 구성합니다.</p>
<p>기본적으로 uv는 지원되는 환경에서 실행될 때 신뢰할 수 있는 게시를 확인하지만, 구성되어 있지 않으면 무시합니다.</p>
<p>uv가 신뢰할 수 있는 게시를 지원하는 환경에는 GitHub Actions와 GitLab CI/CD가 있습니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>automatic</code>:  지원되는 환경에 있으면 신뢰할 수 있는 게시를 시도하고, 실패하면 계속 진행합니다.</li>
<li><code>always</code></li>
<li><code>never</code></li>
</ul></dd><dt id="uv-publish--username"><a href="#uv-publish--username"><code>--username</code></a>, <code>-u</code> <i>username</i></dt><dd><p>업로드에 사용할 사용자 이름입니다.</p>
<p><code>UV_PUBLISH_USERNAME</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-publish--verbose"><a href="#uv-publish--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

## uv workspace

uv 워크스페이스를 살펴봅니다.

<h3 class="cli-reference">사용법</h3>

```
uv workspace [OPTIONS] <COMMAND>
```

<h3 class="cli-reference">명령</h3>

<dl class="cli-reference"><dt><a href="#uv-workspace-metadata"><code>uv workspace metadata</code></a></dt><dd><p>현재 워크스페이스에 대한 메타데이터를 봅니다.</p></dd>
<dt><a href="#uv-workspace-dir"><code>uv workspace dir</code></a></dt><dd><p>워크스페이스 멤버의 경로를 표시합니다.</p></dd>
<dt><a href="#uv-workspace-list"><code>uv workspace list</code></a></dt><dd><p>워크스페이스의 멤버를 나열합니다.</p></dd>
</dl>

### uv workspace metadata

현재 워크스페이스에 대한 메타데이터를 봅니다.

이 명령의 출력은 아직 안정화되지 않았습니다.

<h3 class="cli-reference">사용법</h3>

```
uv workspace metadata [OPTIONS]
```

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-workspace-metadata--active"><a href="#uv-workspace-metadata--active"><code>--active</code></a></dt><dd><p>활성 가상 환경에 의존성을 동기화합니다.</p>
<p><code>VIRTUAL_ENV</code> 환경 변수가 설정되어 있으면 프로젝트나 스크립트용 가상 환경을 만들거나 업데이트하는 대신 활성 가상 환경을 선호합니다.</p>
</dd><dt id="uv-workspace-metadata--allow-insecure-host"><a href="#uv-workspace-metadata--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-workspace-metadata--cache-dir"><a href="#uv-workspace-metadata--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-workspace-metadata--color"><a href="#uv-workspace-metadata--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-workspace-metadata--config-file"><a href="#uv-workspace-metadata--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-workspace-metadata--config-setting"><a href="#uv-workspace-metadata--config-setting"><code>--config-setting</code></a>, <code>--config-settings</code>, <code>-C</code> <i>config-setting</i></dt><dd><p>PEP 517 빌드 백엔드에 전달할 설정으로, <code>KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-workspace-metadata--config-settings-package"><a href="#uv-workspace-metadata--config-settings-package"><code>--config-settings-package</code></a>, <code>--config-settings-package</code> <i>config-settings-package</i></dt><dd><p>특정 패키지의 PEP 517 빌드 백엔드에 전달할 설정으로, <code>PACKAGE:KEY=VALUE</code> 쌍으로 지정합니다.</p>
</dd><dt id="uv-workspace-metadata--default-index"><a href="#uv-workspace-metadata--default-index"><code>--default-index</code></a> <i>default-index</i></dt><dd><p>기본 패키지 인덱스입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--index</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p><code>UV_DEFAULT_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-workspace-metadata--directory"><a href="#uv-workspace-metadata--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-workspace-metadata--exact"><a href="#uv-workspace-metadata--exact"><code>--exact</code></a></dt><dd><p>불필요한 패키지를 제거하는 정확한 동기화를 수행합니다.</p>
<p>기본적으로 동기화는 선택한 해석 결과에 속하지 않는 패키지를 보존합니다. 활성화하면 uv는 환경에서 그러한 패키지를 제거합니다.</p>
</dd><dt id="uv-workspace-metadata--exclude-newer"><a href="#uv-workspace-metadata--exclude-newer"><code>--exclude-newer</code></a> <i>exclude-newer</i></dt><dd><p>후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p>날짜는 패키지 버전의 릴리스 날짜가 아니라 각 개별 배포 아티팩트의 업로드 시각(즉, 각 파일이 패키지 인덱스에 업로드된 시각)과 비교합니다.</p>
<p>RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)을 받습니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p><code>exclude-newer</code>를 비활성화하려면 <code>false</code>를 사용하세요.</p>
<p><code>UV_EXCLUDE_NEWER</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-workspace-metadata--exclude-newer-package"><a href="#uv-workspace-metadata--exclude-newer-package"><code>--exclude-newer-package</code></a> <i>exclude-newer-package</i></dt><dd><p>특정 패키지에 대해 후보 패키지를 주어진 날짜 이전에 업로드된 것으로 제한합니다.</p>
<p><code>PACKAGE=DATE</code> 형식의 패키지와 날짜 쌍을 받습니다. 여기서 <code>DATE</code>는 RFC 3339 타임스탬프(예: <code>2006-12-02T02:07:43Z</code>), 시스템에 구성된 시간대를 기준으로 해석되는 같은 형식의 로컬 날짜(예: <code>2006-12-02</code>), &quot;친숙한&quot; 기간 표기(예: <code>24 hours</code>, <code>1 week</code>, <code>30 days</code>) 또는 ISO 8601 기간(예: <code>PT24H</code>, <code>P7D</code>, <code>P30D</code>)입니다.</p>
<p>기간은 로컬 시간대의 의미를 따르지 않으며, 항상 하루를 24시간으로 가정하여 고정된 초 수로 환산됩니다(예: DST 전환은 무시됩니다). 월과 연 같은 달력 단위는 허용되지 않습니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-workspace-metadata--extra-index-url"><a href="#uv-workspace-metadata--extra-index-url"><code>--extra-index-url</code></a> <i>extra-index-url</i></dt><dd><p>(사용 중단: 대신 <code>--index</code>를 사용하세요) <code>--index-url</code>에 더해 사용할 추가 패키지 인덱스 URL입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--index-url</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--extra-index-url</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>UV_EXTRA_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-workspace-metadata--find-links"><a href="#uv-workspace-metadata--find-links"><code>--find-links</code></a>, <code>-f</code> <i>find-links</i></dt><dd><p>레지스트리 인덱스에서 찾은 배포판 외에 후보 배포판을 검색할 위치입니다.</p>
<p>경로인 경우 대상은 최상위 수준에 wheel 파일(<code>.whl</code>) 또는 소스 배포판(예: <code>.tar.gz</code> 또는 <code>.zip</code>) 형태의 패키지를 포함하는 디렉터리여야 합니다.</p>
<p>URL인 경우 페이지는 위에서 설명한 형식을 따르는 패키지 파일 링크의 단순 목록을 포함해야 합니다.</p>
<p><code>UV_FIND_LINKS</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-workspace-metadata--fork-strategy"><a href="#uv-workspace-metadata--fork-strategy"><code>--fork-strategy</code></a> <i>fork-strategy</i></dt><dd><p>Python 버전과 플랫폼에 걸쳐 주어진 패키지의 여러 버전을 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 지원되는 각 Python 버전(<code>requires-python</code>)에 대해 각 패키지의 최신 버전을 선택하도록 최적화하면서, 플랫폼에 걸쳐 선택되는 버전의 수를 최소화합니다.</p>
<p><code>fewest</code>에서는 uv가 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환되는 이전 버전을 선호하여 각 패키지에 대해 선택되는 버전의 수를 최소화합니다.</p>
<p><code>UV_FORK_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>fewest</code>:  각 패키지에 대해 가장 적은 수의 버전을 선택하도록 최적화합니다. 더 넓은 범위의 지원 Python 버전이나 플랫폼과 호환된다면 이전 버전을 선호할 수 있습니다.</li>
<li><code>requires-python</code>:  지원되는 각 Python 버전에 대해 각 패키지의 지원되는 최신 버전을 선택하도록 최적화합니다.</li>
</ul></dd><dt id="uv-workspace-metadata--frozen"><a href="#uv-workspace-metadata--frozen"><code>--frozen</code></a></dt><dd><p>최신 상태인지 확인하지 않고 <code>uv.lock</code>이 존재하는지만 확인합니다 [env: UV_FROZEN=]</p>
</dd><dt id="uv-workspace-metadata--help"><a href="#uv-workspace-metadata--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-workspace-metadata--index"><a href="#uv-workspace-metadata--index"><code>--index</code></a> <i>index</i></dt><dd><p>기본 인덱스에 더해 의존성을 해석할 때 사용할 인덱스입니다.</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 제공한 모든 인덱스는 <code>--default-index</code>로 지정한 인덱스(기본값은 PyPI)보다 우선합니다. <code>--index</code> 플래그를 여러 개 제공하면 앞에 있는 값이 우선합니다.</p>
<p><code>uv.toml</code> 또는 <code>pyproject.toml</code>에 구성된 인덱스는 이름으로 선택할 수 있습니다. 상대 경로보다 인덱스 이름을 선호하려면 <code>index-by-name</code> 미리 보기 기능을 활성화하세요.</p>
<p>상대 경로를 인덱스 이름과 구분하려면 Unix에서는 <code>./</code> 또는 <code>../</code>를, Windows에서는 <code>.\\</code>, <code>..\\</code>, <code>./</code> 또는 <code>../</code>를 사용할 수 있습니다.</p>
<p><code>UV_INDEX</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-workspace-metadata--index-strategy"><a href="#uv-workspace-metadata--index-strategy"><code>--index-strategy</code></a> <i>index-strategy</i></dt><dd><p>여러 인덱스 URL에 대해 해석할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 주어진 패키지를 사용할 수 있는 첫 번째 인덱스에서 멈추고, 해석을 그 첫 번째 인덱스에 있는 것으로 제한합니다(<code>first-index</code>). 이렇게 하면 공격자가 같은 이름의 악성 패키지를 다른 인덱스에 업로드하는 &quot;의존성 혼동(dependency confusion)&quot; 공격을 방지합니다.</p>
<p><code>UV_INDEX_STRATEGY</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>first-index</code>:  주어진 패키지 이름에 일치하는 항목을 반환하는 첫 번째 인덱스의 결과만 사용합니다.</li>
<li><code>unsafe-first-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하되, 첫 번째 인덱스의 버전을 모두 소진한 뒤 다음 인덱스로 넘어갑니다.</li>
<li><code>unsafe-best-match</code>:  모든 인덱스에서 모든 패키지 이름을 검색하고 발견된 &quot;최선의&quot; 버전을 선호합니다. 패키지 버전이 여러 인덱스에 있으면 첫 번째 인덱스의 항목만 봅니다.</li>
</ul></dd><dt id="uv-workspace-metadata--index-url"><a href="#uv-workspace-metadata--index-url"><code>--index-url</code></a>, <code>-i</code> <i>index-url</i></dt><dd><p>(사용 중단: 대신 <code>--default-index</code>를 사용하세요) Python 패키지 인덱스의 URL입니다(기본값: <a href="https://pypi.org/simple">https://pypi.org/simple</a>).</p>
<p>PEP 503(simple repository API)을 준수하는 저장소 또는 같은 형식으로 구성된 로컬 디렉터리를 받습니다.</p>
<p>이 플래그로 지정한 인덱스는 <code>--extra-index-url</code> 플래그로 지정한 다른 모든 인덱스보다 우선순위가 낮습니다.</p>
<p><code>UV_INDEX_URL</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-workspace-metadata--keyring-provider"><a href="#uv-workspace-metadata--keyring-provider"><code>--keyring-provider</code></a> <i>keyring-provider</i></dt><dd><p>인덱스 URL 인증에 <code>keyring</code> 사용을 시도합니다.</p>
<p>현재는 <code>--keyring-provider subprocess</code>만 지원하며, 이는 uv가 <code>keyring</code> CLI를 사용하여 인증을 처리하도록 구성합니다.</p>
<p>기본값은 <code>disabled</code>입니다.</p>
<p><code>UV_KEYRING_PROVIDER</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disabled</code>:  자격 증명 조회에 keyring을 사용하지 않습니다.</li>
<li><code>subprocess</code>:  자격 증명 조회에 <code>keyring</code> 명령을 사용합니다.</li>
</ul></dd><dt id="uv-workspace-metadata--link-mode"><a href="#uv-workspace-metadata--link-mode"><code>--link-mode</code></a> <i>link-mode</i></dt><dd><p>전역 캐시에서 패키지를 설치할 때 사용할 방법입니다.</p>
<p>이 옵션은 소스 배포판을 빌드할 때만 사용됩니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>clone</code>(Copy-on-Write라고도 함)이고, Windows에서는 <code>hardlink</code>입니다.</p>
<p>경고: 심볼릭 링크 링크 모드는 캐시와 대상 환경을 긴밀하게 결합하므로 사용을 권장하지 않습니다. 예를 들어 캐시를 비우면(<code>uv cache clean</code>) 기반이 되는 소스 파일이 제거되어 설치된 모든 패키지가 깨집니다. 심볼릭 링크는 주의해서 사용하세요.</p>
<p><code>UV_LINK_MODE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>clone</code>:  소스의 패키지를 대상으로 클론(즉, copy-on-write)합니다.</li>
<li><code>copy</code>:  소스의 패키지를 대상으로 복사합니다.</li>
<li><code>hardlink</code>:  소스의 패키지를 대상으로 하드 링크합니다.</li>
<li><code>symlink</code>:  소스의 패키지를 대상으로 심볼릭 링크합니다.</li>
</ul></dd><dt id="uv-workspace-metadata--locked"><a href="#uv-workspace-metadata--locked"><code>--locked</code></a></dt><dd><p>잠금 파일이 최신 상태인지 확인합니다 [env: UV_LOCKED=]</p>
<p>해석 후에도 <code>uv.lock</code>이 변경되지 않은 상태로 유지되는지 확인합니다. 잠금 파일이 없거나 업데이트해야 하면 uv는 오류와 함께 종료됩니다.</p>
</dd><dt id="uv-workspace-metadata--managed-python"><a href="#uv-workspace-metadata--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-workspace-metadata--no-binary"><a href="#uv-workspace-metadata--no-binary"><code>--no-binary</code></a></dt><dd><p>미리 빌드된 wheel을 설치하지 않습니다.</p>
<p>주어진 패키지는 소스에서 빌드되어 설치됩니다. 리졸버는 가능한 경우 패키지 메타데이터를 추출하기 위해 여전히 미리 빌드된 wheel을 사용합니다.</p>
<p><code>UV_NO_BINARY</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-workspace-metadata--no-binary-package"><a href="#uv-workspace-metadata--no-binary-package"><code>--no-binary-package</code></a> <i>no-binary-package</i></dt><dd><p>특정 패키지에 대해 미리 빌드된 wheel을 설치하지 않습니다 [env: <code>UV_NO_BINARY_PACKAGE</code>=]</p>
<p>패키지 이름은 환경과 구성의 목록에 추가됩니다. 그 목록과 명령줄에서 앞서 지정한 패키지 이름을 지우려면 <code>:none:</code>을 사용하세요.</p>
</dd><dt id="uv-workspace-metadata--no-build"><a href="#uv-workspace-metadata--no-build"><code>--no-build</code></a></dt><dd><p>소스 배포판을 빌드하지 않습니다.</p>
<p>활성화하면 uv는 이전에 빌드한 소스 배포판의 캐시된 wheel을 재사용하지만, 소스 배포판을 빌드해야 하는 작업은 오류와 함께 종료됩니다. 워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다. 또한 uv는 편집 가능한 요구 사항도 계속 빌드하며, 해당 빌드 백엔드는 임의의 Python 코드를 실행할 수 있습니다.</p>
<p><code>UV_NO_BUILD</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-workspace-metadata--no-build-isolation"><a href="#uv-workspace-metadata--no-build-isolation"><code>--no-build-isolation</code></a></dt><dd><p>소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
<p><code>UV_NO_BUILD_ISOLATION</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-workspace-metadata--no-build-isolation-package"><a href="#uv-workspace-metadata--no-build-isolation-package"><code>--no-build-isolation-package</code></a> <i>no-build-isolation-package</i></dt><dd><p>특정 패키지의 소스 배포판을 빌드할 때 격리를 비활성화합니다.</p>
<p>PEP 518로 지정한 해당 패키지의 빌드 의존성이 이미 설치되어 있다고 가정합니다.</p>
</dd><dt id="uv-workspace-metadata--no-build-package"><a href="#uv-workspace-metadata--no-build-package"><code>--no-build-package</code></a> <i>no-build-package</i></dt><dd><p>특정 패키지의 소스 배포판을 빌드하지 않습니다 [env: <code>UV_NO_BUILD_PACKAGE</code>=]</p>
<p>워크스페이스의 프로젝트와 같은 직접 관리하는(first-party) 패키지는 여전히 빌드됩니다.</p>
<p>패키지 이름은 환경과 구성의 목록에 추가됩니다. 그 목록과 명령줄에서 앞서 지정한 패키지 이름을 지우려면 <code>:none:</code>을 사용하세요.</p>
</dd><dt id="uv-workspace-metadata--no-cache"><a href="#uv-workspace-metadata--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-workspace-metadata--no-config"><a href="#uv-workspace-metadata--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-workspace-metadata--no-index"><a href="#uv-workspace-metadata--no-index"><code>--no-index</code></a></dt><dd><p>레지스트리 인덱스(예: PyPI)를 무시하고, 대신 직접 URL 의존성과 <code>--find-links</code>로 제공한 의존성에 의존합니다.</p>
</dd><dt id="uv-workspace-metadata--no-managed-python"><a href="#uv-workspace-metadata--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-workspace-metadata--no-progress"><a href="#uv-workspace-metadata--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-workspace-metadata--no-python-downloads"><a href="#uv-workspace-metadata--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-workspace-metadata--no-require-build-hashes"><a href="#uv-workspace-metadata--no-require-build-hashes"><code>--no-require-build-hashes</code></a></dt><dd><p>모든 빌드 의존성에 해시를 요구하지는 않습니다.</p>
</dd><dt id="uv-workspace-metadata--no-sources"><a href="#uv-workspace-metadata--no-sources"><code>--no-sources</code></a></dt><dd><p>의존성을 해석할 때 <code>tool.uv.sources</code> 테이블을 무시합니다. 워크스페이스, Git, URL 또는 로컬 경로 소스를 사용하는 대신 표준을 준수하는 게시 가능한 패키지 메타데이터를 기준으로 잠그는 데 사용합니다.</p>
<p><code>UV_NO_SOURCES</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-workspace-metadata--no-sources-package"><a href="#uv-workspace-metadata--no-sources-package"><code>--no-sources-package</code></a> <i>no-sources-package</i></dt><dd><p>지정한 패키지에 대해 <code>tool.uv.sources</code> 테이블의 소스를 사용하지 않습니다 [env: <code>UV_NO_SOURCES_PACKAGE</code>=]</p>
</dd><dt id="uv-workspace-metadata--offline"><a href="#uv-workspace-metadata--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-workspace-metadata--output-version"><a href="#uv-workspace-metadata--output-version"><code>--output-version</code></a> <i>version</i></dt><dd><p>메타데이터 스키마의 특정 버전을 요청합니다.</p>
<p>버전을 생략하거나 인식할 수 없으면 uv는 최신 스키마를 사용합니다. 출력의 <code>schema.version</code> 필드는 사용된 스키마를 나타냅니다. 현재는 <code>preview</code>만 지원합니다.</p>
</dd><dt id="uv-workspace-metadata--prerelease"><a href="#uv-workspace-metadata--prerelease"><code>--prerelease</code></a> <i>prerelease</i></dt><dd><p>사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 안정 버전 후보를 선호하며, 활성 제약 조건을 충족하는 모든 안정 버전 후보가 거부된 뒤에만 사전 릴리스로 대체합니다(<code>if-necessary</code>).</p>
<p><code>UV_PRERELEASE</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>disallow</code>:  모든 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>allow</code>:  모든 사전 릴리스 버전을 허용합니다.</li>
<li><code>if-necessary</code>:  안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다.</li>
<li><code>explicit</code>:  명시적인 사전 릴리스 지정자가 있는 직접 관리하는(first-party) 패키지에 대해 안정 버전을 선호하고, 필요하면 사전 릴리스 버전으로 대체합니다. 다른 모든 패키지에는 사전 릴리스 버전을 허용하지 않습니다.</li>
<li><code>if-necessary-or-explicit</code>:  <code>if-necessary</code>의 사용 중단된 별칭입니다.</li>
</ul></dd><dt id="uv-workspace-metadata--prerelease-package"><a href="#uv-workspace-metadata--prerelease-package"><code>--prerelease-package</code></a> <i>prerelease-package</i></dt><dd><p>특정 패키지의 사전 릴리스 버전을 고려할 때 사용할 전략입니다.</p>
<p><code>PACKAGE=MODE</code> 형식의 패키지와 모드 쌍을 받습니다. 여기서 <code>MODE</code>는 <code>--prerelease</code>가 받는 모든 값입니다.</p>
<p>서로 다른 패키지에 대해 여러 번 지정할 수 있습니다.</p>
</dd><dt id="uv-workspace-metadata--project"><a href="#uv-workspace-metadata--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-workspace-metadata--python"><a href="#uv-workspace-metadata--python"><code>--python</code></a>, <code>-p</code> <i>python</i></dt><dd><p>해석 중에 사용할 Python 인터프리터입니다.</p>
<p>wheel이 없을 때 패키지 메타데이터를 확인하기 위해 소스 배포판을 빌드하려면 Python 인터프리터가 필요합니다.</p>
<p><code>requires-python</code>이 설정되지 않은 경우 인터프리터는 최소 Python 버전의 대체 값으로도 사용됩니다.</p>
<p>Python 검색과 지원되는 요청 형식에 대한 자세한 내용은 <a href="#uv-python">uv python</a>을 참고하세요.</p>
<p><code>UV_PYTHON</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-workspace-metadata--quiet"><a href="#uv-workspace-metadata--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-workspace-metadata--refresh"><a href="#uv-workspace-metadata--refresh"><code>--refresh</code></a></dt><dd><p>캐시된 모든 데이터를 새로 고칩니다.</p>
</dd><dt id="uv-workspace-metadata--refresh-package"><a href="#uv-workspace-metadata--refresh-package"><code>--refresh-package</code></a> <i>refresh-package</i></dt><dd><p>특정 패키지의 캐시된 데이터를 새로 고칩니다.</p>
</dd><dt id="uv-workspace-metadata--require-build-hashes"><a href="#uv-workspace-metadata--require-build-hashes"><code>--require-build-hashes</code></a></dt><dd><p>모든 빌드 의존성에 해시를 요구합니다.</p>
<p>해시는 <code>tool.uv.build-constraint-dependencies</code> 또는 <code>build-system.requires</code>의 URL 프래그먼트(예: <code>#sha256=...</code>)로 제공할 수 있습니다. 런타임 의존성에는 해시를 요구하지 않습니다.</p>
<p>이 옵션은 <code>--require-hashes</code>와 별개입니다. 그 옵션은 <code>uv pip</code> 설치에서는 런타임 요구 사항에 적용되고, <code>uv build</code>에서는 명령줄 빌드 제약 조건에 적용됩니다.</p>
<p>번들로 포함된 <code>uv_build</code> 백엔드는 uv 실행 파일의 일부이므로 uv가 이를 사용할 때는 해시가 필요하지 않습니다. 빌드 격리를 비활성화하면 빌드 의존성이 이미 설치되어 있어야 하며 그 해시는 확인하지 않습니다.</p>
</dd><dt id="uv-workspace-metadata--resolution"><a href="#uv-workspace-metadata--resolution"><code>--resolution</code></a> <i>resolution</i></dt><dd><p>주어진 패키지 요구 사항에 대해 호환되는 여러 버전 중에서 선택할 때 사용할 전략입니다.</p>
<p>기본적으로 uv는 각 패키지의 호환되는 최신 버전을 사용합니다(<code>highest</code>).</p>
<p><code>UV_RESOLUTION</code> 환경 변수로도 설정할 수 있습니다.</p><p>가능한 값:</p>
<ul>
<li><code>highest</code>:  각 패키지의 호환되는 가장 높은 버전으로 해석합니다.</li>
<li><code>lowest</code>:  각 패키지의 호환되는 가장 낮은 버전으로 해석합니다.</li>
<li><code>lowest-direct</code>:  직접 의존성은 호환되는 가장 낮은 버전으로, 전이 의존성은 호환되는 가장 높은 버전으로 해석합니다.</li>
</ul></dd><dt id="uv-workspace-metadata--script"><a href="#uv-workspace-metadata--script"><code>--script</code></a> <i>script</i></dt><dd><p>현재 워크스페이스가 아니라 지정한 PEP 723 Python 스크립트의 메타데이터를 봅니다.</p>
<p>지정하면 uv는 PEP 723에 따라 스크립트의 인라인 메타데이터 테이블을 기반으로 의존성을 해석합니다.</p>
</dd><dt id="uv-workspace-metadata--sync"><a href="#uv-workspace-metadata--sync"><code>--sync</code></a></dt><dd><p>출력에 모듈 소유권 메타데이터를 포함하도록 환경을 동기화합니다.</p>
<p>임포트할 수 있는 모듈 이름에서 그 모듈을 제공하는 패키지 노드에 대한 참조로의 매핑을 추가합니다. 기본적으로 환경은 정확하지 않은(inexact) 모드로 동기화됩니다.</p>
<p>또한 <code>--locked</code> 또는 <code>--frozen</code>을 지정하지 않는 한 잠금 파일을 만들거나 업데이트할 수 있게 합니다. 스크립트의 경우 잠금 파일이 이미 있을 때만 업데이트됩니다.</p>
</dd><dt id="uv-workspace-metadata--system-certs"><a href="#uv-workspace-metadata--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-workspace-metadata--tls-ca-store"><a href="#uv-workspace-metadata--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-workspace-metadata--upgrade"><a href="#uv-workspace-metadata--upgrade"><code>--upgrade</code></a>, <code>-U</code></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 패키지 업그레이드를 허용합니다. <code>--refresh</code>를 함께 적용합니다.</p>
</dd><dt id="uv-workspace-metadata--upgrade-group"><a href="#uv-workspace-metadata--upgrade-group"><code>--upgrade-group</code></a> <i>upgrade-group</i></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 의존성 그룹에 있는 모든 패키지의 업그레이드를 허용합니다.</p>
</dd><dt id="uv-workspace-metadata--upgrade-package"><a href="#uv-workspace-metadata--upgrade-package"><code>--upgrade-package</code></a>, <code>-P</code> <i>upgrade-package</i></dt><dd><p>기존 출력 파일에 고정된 버전을 무시하고 특정 패키지의 업그레이드를 허용합니다. <code>--refresh-package</code>를 함께 적용합니다.</p>
</dd><dt id="uv-workspace-metadata--verbose"><a href="#uv-workspace-metadata--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

### uv workspace dir

워크스페이스 멤버의 경로를 표시합니다.

기본적으로 워크스페이스 루트 디렉터리의 경로를 표시합니다. 대신 워크스페이스 멤버의 경로를 표시하려면 `--package` 옵션을 사용할 수 있습니다.

워크스페이스 밖에서 사용하면, 즉 `pyproject.toml`을 찾을 수 없으면 uv는 오류와 함께 종료됩니다.

<h3 class="cli-reference">사용법</h3>

```
uv workspace dir [OPTIONS]
```

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-workspace-dir--allow-insecure-host"><a href="#uv-workspace-dir--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-workspace-dir--cache-dir"><a href="#uv-workspace-dir--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-workspace-dir--color"><a href="#uv-workspace-dir--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-workspace-dir--config-file"><a href="#uv-workspace-dir--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-workspace-dir--directory"><a href="#uv-workspace-dir--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-workspace-dir--help"><a href="#uv-workspace-dir--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-workspace-dir--managed-python"><a href="#uv-workspace-dir--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-workspace-dir--no-cache"><a href="#uv-workspace-dir--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-workspace-dir--no-config"><a href="#uv-workspace-dir--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-workspace-dir--no-managed-python"><a href="#uv-workspace-dir--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-workspace-dir--no-progress"><a href="#uv-workspace-dir--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-workspace-dir--no-python-downloads"><a href="#uv-workspace-dir--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-workspace-dir--offline"><a href="#uv-workspace-dir--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-workspace-dir--package"><a href="#uv-workspace-dir--package"><code>--package</code></a> <i>package</i></dt><dd><p>워크스페이스에 있는 특정 패키지의 경로를 표시합니다.</p>
</dd><dt id="uv-workspace-dir--project"><a href="#uv-workspace-dir--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-workspace-dir--quiet"><a href="#uv-workspace-dir--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-workspace-dir--system-certs"><a href="#uv-workspace-dir--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-workspace-dir--tls-ca-store"><a href="#uv-workspace-dir--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-workspace-dir--verbose"><a href="#uv-workspace-dir--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

### uv workspace list

워크스페이스의 멤버를 나열합니다.

워크스페이스 멤버의 이름을 줄바꿈으로 구분하여 표시합니다.

<h3 class="cli-reference">사용법</h3>

```
uv workspace list [OPTIONS]
```

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-workspace-list--allow-insecure-host"><a href="#uv-workspace-list--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-workspace-list--cache-dir"><a href="#uv-workspace-list--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-workspace-list--color"><a href="#uv-workspace-list--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-workspace-list--config-file"><a href="#uv-workspace-list--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-workspace-list--directory"><a href="#uv-workspace-list--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-workspace-list--help"><a href="#uv-workspace-list--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-workspace-list--managed-python"><a href="#uv-workspace-list--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-workspace-list--no-cache"><a href="#uv-workspace-list--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-workspace-list--no-config"><a href="#uv-workspace-list--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-workspace-list--no-managed-python"><a href="#uv-workspace-list--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-workspace-list--no-progress"><a href="#uv-workspace-list--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-workspace-list--no-python-downloads"><a href="#uv-workspace-list--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-workspace-list--offline"><a href="#uv-workspace-list--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-workspace-list--paths"><a href="#uv-workspace-list--paths"><code>--paths</code></a></dt><dd><p>이름 대신 경로를 표시합니다.</p>
</dd><dt id="uv-workspace-list--project"><a href="#uv-workspace-list--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-workspace-list--quiet"><a href="#uv-workspace-list--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-workspace-list--scripts"><a href="#uv-workspace-list--scripts"><code>--scripts</code></a></dt><dd><p>워크스페이스에서 인라인 메타데이터가 있는 모든 독립 실행형 스크립트를 나열합니다.</p>
</dd><dt id="uv-workspace-list--system-certs"><a href="#uv-workspace-list--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-workspace-list--tls-ca-store"><a href="#uv-workspace-list--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-workspace-list--verbose"><a href="#uv-workspace-list--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

## uv cache

uv의 캐시를 관리합니다.

<h3 class="cli-reference">사용법</h3>

```
uv cache [OPTIONS] <COMMAND>
```

<h3 class="cli-reference">명령</h3>

<dl class="cli-reference"><dt><a href="#uv-cache-clean"><code>uv cache clean</code></a></dt><dd><p>캐시를 비워 모든 항목 또는 특정 패키지에 연결된 항목을 제거합니다.</p></dd>
<dt><a href="#uv-cache-prune"><code>uv cache prune</code></a></dt><dd><p>연결이 끊긴 캐시 항목과 캐시된 환경을 정리합니다.</p></dd>
<dt><a href="#uv-cache-dir"><code>uv cache dir</code></a></dt><dd><p>캐시 디렉터리를 표시합니다.</p></dd>
<dt><a href="#uv-cache-size"><code>uv cache size</code></a></dt><dd><p>캐시 크기를 표시합니다.</p></dd>
</dl>

### uv cache clean

캐시를 비워 모든 항목 또는 특정 패키지에 연결된 항목을 제거합니다.

<h3 class="cli-reference">사용법</h3>

```
uv cache clean [OPTIONS] [PACKAGE]...
```

<h3 class="cli-reference">인수</h3>

<dl class="cli-reference"><dt id="uv-cache-clean--package"><a href="#uv-cache-clean--package"><code>PACKAGE</code></a></dt><dd><p>캐시에서 제거할 패키지입니다.</p>
</dd></dl>

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-cache-clean--allow-insecure-host"><a href="#uv-cache-clean--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-cache-clean--cache-dir"><a href="#uv-cache-clean--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-cache-clean--color"><a href="#uv-cache-clean--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-cache-clean--config-file"><a href="#uv-cache-clean--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-cache-clean--directory"><a href="#uv-cache-clean--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-cache-clean--force"><a href="#uv-cache-clean--force"><code>--force</code></a></dt><dd><p>캐시 잠금을 기다리거나 <code>CACHEDIR.TAG</code>를 확인하지 않고 진행합니다.</p>
<p>기본적으로 <code>uv cache clean</code>은 다른 프로세스가 캐시 사용을 마칠 때까지 기다리며, 비어 있지 않은 디렉터리의 내용을 제거하기 전에 유효한 <code>CACHEDIR.TAG</code> 파일을 요구합니다.</p>
</dd><dt id="uv-cache-clean--help"><a href="#uv-cache-clean--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-cache-clean--managed-python"><a href="#uv-cache-clean--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-cache-clean--no-cache"><a href="#uv-cache-clean--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-cache-clean--no-config"><a href="#uv-cache-clean--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-cache-clean--no-managed-python"><a href="#uv-cache-clean--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-cache-clean--no-progress"><a href="#uv-cache-clean--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-cache-clean--no-python-downloads"><a href="#uv-cache-clean--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-cache-clean--offline"><a href="#uv-cache-clean--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-cache-clean--project"><a href="#uv-cache-clean--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-cache-clean--quiet"><a href="#uv-cache-clean--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-cache-clean--system-certs"><a href="#uv-cache-clean--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-cache-clean--tls-ca-store"><a href="#uv-cache-clean--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-cache-clean--verbose"><a href="#uv-cache-clean--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

### uv cache prune

연결이 끊긴 캐시 항목과 캐시된 환경을 정리합니다.

<h3 class="cli-reference">사용법</h3>

```
uv cache prune [OPTIONS]
```

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-cache-prune--allow-insecure-host"><a href="#uv-cache-prune--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-cache-prune--cache-dir"><a href="#uv-cache-prune--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-cache-prune--ci"><a href="#uv-cache-prune--ci"><code>--ci</code></a></dt><dd><p>GitHub Actions 같은 지속적 통합 환경에서 유지하기 좋도록 캐시를 최적화합니다.</p>
<p>기본적으로 uv는 고성능 패키지 설치를 위해 소스에서 빌드한 wheel과 직접 다운로드한 미리 빌드된 wheel을 모두 캐시합니다. 하지만 일부 시나리오에서는 미리 빌드된 wheel을 유지하는 것이 바람직하지 않을 수 있습니다. 예를 들어 GitHub Actions에서는 미리 빌드된 wheel을 캐시에서 생략하고 실행할 때마다 다시 다운로드하는 편이 더 빠릅니다. 그러나 wheel 빌드 과정은 특히 확장 모듈의 경우 비용이 클 수 있으므로, 소스에서 빌드한 wheel은 일반적으로 캐시하는 편이 더 <em>빠릅니다</em>.</p>
<p><code>--ci</code> 모드에서 uv는 미리 빌드된 wheel을 캐시에서 정리하지만, 소스에서 빌드한 wheel은 유지합니다.</p>
</dd><dt id="uv-cache-prune--color"><a href="#uv-cache-prune--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-cache-prune--config-file"><a href="#uv-cache-prune--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-cache-prune--directory"><a href="#uv-cache-prune--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-cache-prune--force"><a href="#uv-cache-prune--force"><code>--force</code></a></dt><dd><p>캐시 잠금을 기다리거나 <code>CACHEDIR.TAG</code>를 확인하지 않고 진행합니다.</p>
<p>기본적으로 <code>uv cache prune</code>은 다른 프로세스가 캐시 사용을 마칠 때까지 기다리며, 비어 있지 않은 디렉터리의 내용을 제거하기 전에 유효한 <code>CACHEDIR.TAG</code> 파일을 요구합니다.</p>
</dd><dt id="uv-cache-prune--help"><a href="#uv-cache-prune--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-cache-prune--managed-python"><a href="#uv-cache-prune--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-cache-prune--no-cache"><a href="#uv-cache-prune--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-cache-prune--no-config"><a href="#uv-cache-prune--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-cache-prune--no-managed-python"><a href="#uv-cache-prune--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-cache-prune--no-progress"><a href="#uv-cache-prune--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-cache-prune--no-python-downloads"><a href="#uv-cache-prune--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-cache-prune--offline"><a href="#uv-cache-prune--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-cache-prune--project"><a href="#uv-cache-prune--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-cache-prune--quiet"><a href="#uv-cache-prune--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-cache-prune--system-certs"><a href="#uv-cache-prune--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-cache-prune--tls-ca-store"><a href="#uv-cache-prune--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-cache-prune--verbose"><a href="#uv-cache-prune--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

### uv cache dir

캐시 디렉터리를 표시합니다.

기본적으로 캐시는 Unix에서는 `$XDG_CACHE_HOME/uv` 또는 `$HOME/.cache/uv`, Windows에서는 `%LOCALAPPDATA%\uv\cache`에 저장됩니다.

`--no-cache`를 사용하면 캐시는 임시 디렉터리에 저장되고 프로세스가 종료될 때 삭제됩니다.

`cache-dir` 설정, `--cache-dir` 옵션 또는 `$UV_CACHE_DIR` 환경 변수로 다른 캐시 디렉터리를 지정할 수 있습니다.

성능을 위해서는 캐시 디렉터리가 uv가 작업하는 Python 환경과 같은 파일 시스템에 있는 것이 중요합니다.

<h3 class="cli-reference">사용법</h3>

```
uv cache dir [OPTIONS]
```

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-cache-dir--allow-insecure-host"><a href="#uv-cache-dir--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-cache-dir--cache-dir"><a href="#uv-cache-dir--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-cache-dir--color"><a href="#uv-cache-dir--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-cache-dir--config-file"><a href="#uv-cache-dir--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-cache-dir--directory"><a href="#uv-cache-dir--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-cache-dir--help"><a href="#uv-cache-dir--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-cache-dir--managed-python"><a href="#uv-cache-dir--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-cache-dir--no-cache"><a href="#uv-cache-dir--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-cache-dir--no-config"><a href="#uv-cache-dir--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-cache-dir--no-managed-python"><a href="#uv-cache-dir--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-cache-dir--no-progress"><a href="#uv-cache-dir--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-cache-dir--no-python-downloads"><a href="#uv-cache-dir--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-cache-dir--offline"><a href="#uv-cache-dir--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-cache-dir--project"><a href="#uv-cache-dir--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-cache-dir--quiet"><a href="#uv-cache-dir--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-cache-dir--system-certs"><a href="#uv-cache-dir--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-cache-dir--tls-ca-store"><a href="#uv-cache-dir--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-cache-dir--verbose"><a href="#uv-cache-dir--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

### uv cache size

캐시 크기를 표시합니다.

캐시 디렉터리의 전체 크기를 표시합니다. 여기에는 다운로드하거나 빌드한 모든 wheel, 소스 배포판 및 기타 캐시된 데이터가 포함됩니다. 기본적으로 출력이 터미널이면 사람이 읽을 수 있는 크기를 표시하고, 그렇지 않으면 원시 바이트를 표시합니다.

<h3 class="cli-reference">사용법</h3>

```
uv cache size [OPTIONS]
```

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-cache-size--allow-insecure-host"><a href="#uv-cache-size--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-cache-size--cache-dir"><a href="#uv-cache-size--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-cache-size--color"><a href="#uv-cache-size--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-cache-size--config-file"><a href="#uv-cache-size--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-cache-size--directory"><a href="#uv-cache-size--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-cache-size--help"><a href="#uv-cache-size--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-cache-size--human"><a href="#uv-cache-size--human"><code>--human</code></a>, <code>--human-readable</code>, <code>-H</code></dt><dd><p>캐시 크기를 사람이 읽을 수 있는 형식으로 표시합니다(예: 원시 바이트 대신 <code>1.2GiB</code>)</p>
</dd><dt id="uv-cache-size--managed-python"><a href="#uv-cache-size--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-cache-size--no-cache"><a href="#uv-cache-size--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-cache-size--no-config"><a href="#uv-cache-size--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-cache-size--no-managed-python"><a href="#uv-cache-size--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-cache-size--no-progress"><a href="#uv-cache-size--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-cache-size--no-python-downloads"><a href="#uv-cache-size--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-cache-size--offline"><a href="#uv-cache-size--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-cache-size--output-format"><a href="#uv-cache-size--output-format"><code>--output-format</code></a> <i>output-format</i></dt><dd><p>출력 형식을 선택합니다.</p>
<p>[기본값: auto]</p><p>가능한 값:</p>
<ul>
<li><code>auto</code>:  터미널에서는 사람이 읽을 수 있는 크기를, 그 외에는 원시 바이트를 표시합니다.</li>
<li><code>human</code>:  캐시 크기를 사람이 읽을 수 있는 형식으로 표시합니다.</li>
<li><code>machine</code>:  캐시 크기를 원시 바이트로 표시합니다.</li>
</ul></dd><dt id="uv-cache-size--project"><a href="#uv-cache-size--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-cache-size--quiet"><a href="#uv-cache-size--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-cache-size--system-certs"><a href="#uv-cache-size--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-cache-size--tls-ca-store"><a href="#uv-cache-size--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-cache-size--verbose"><a href="#uv-cache-size--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

## uv self

uv 실행 파일을 관리합니다.

<h3 class="cli-reference">사용법</h3>

```
uv self [OPTIONS] <COMMAND>
```

<h3 class="cli-reference">명령</h3>

<dl class="cli-reference"><dt><a href="#uv-self-update"><code>uv self update</code></a></dt><dd><p>uv를 업데이트합니다.</p></dd>
<dt><a href="#uv-self-version"><code>uv self version</code></a></dt><dd><p>uv의 버전을 표시합니다.</p></dd>
</dl>

### uv self update

uv를 업데이트합니다.

<h3 class="cli-reference">사용법</h3>

```
uv self update [OPTIONS] [TARGET_VERSION]
```

<h3 class="cli-reference">인수</h3>

<dl class="cli-reference"><dt id="uv-self-update--target_version"><a href="#uv-self-update--target_version"><code>TARGET_VERSION</code></a></dt><dd><p>지정한 버전으로 업데이트합니다. 지정하지 않으면 uv는 최신 버전으로 업데이트됩니다.</p>
</dd></dl>

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-self-update--allow-insecure-host"><a href="#uv-self-update--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-self-update--cache-dir"><a href="#uv-self-update--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-self-update--color"><a href="#uv-self-update--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-self-update--config-file"><a href="#uv-self-update--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-self-update--directory"><a href="#uv-self-update--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-self-update--dry-run"><a href="#uv-self-update--dry-run"><code>--dry-run</code></a></dt><dd><p>업데이트를 수행하지 않고 실행합니다.</p>
</dd><dt id="uv-self-update--help"><a href="#uv-self-update--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-self-update--managed-python"><a href="#uv-self-update--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-self-update--no-cache"><a href="#uv-self-update--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-self-update--no-config"><a href="#uv-self-update--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-self-update--no-managed-python"><a href="#uv-self-update--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-self-update--no-progress"><a href="#uv-self-update--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-self-update--no-python-downloads"><a href="#uv-self-update--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-self-update--offline"><a href="#uv-self-update--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-self-update--project"><a href="#uv-self-update--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-self-update--quiet"><a href="#uv-self-update--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-self-update--system-certs"><a href="#uv-self-update--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-self-update--tls-ca-store"><a href="#uv-self-update--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-self-update--token"><a href="#uv-self-update--token"><code>--token</code></a> <i>token</i></dt><dd><p>인증에 사용할 GitHub 토큰입니다. 토큰이 필수는 아니지만 속도 제한에 걸릴 가능성을 줄이는 데 사용할 수 있습니다.</p>
<p><code>UV_GITHUB_TOKEN</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-self-update--verbose"><a href="#uv-self-update--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

### uv self version

uv의 버전을 표시합니다.

<h3 class="cli-reference">사용법</h3>

```
uv self version [OPTIONS]
```

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-self-version--allow-insecure-host"><a href="#uv-self-version--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-self-version--cache-dir"><a href="#uv-self-version--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-self-version--color"><a href="#uv-self-version--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-self-version--config-file"><a href="#uv-self-version--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-self-version--directory"><a href="#uv-self-version--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-self-version--help"><a href="#uv-self-version--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-self-version--managed-python"><a href="#uv-self-version--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-self-version--no-cache"><a href="#uv-self-version--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-self-version--no-config"><a href="#uv-self-version--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-self-version--no-managed-python"><a href="#uv-self-version--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-self-version--no-progress"><a href="#uv-self-version--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-self-version--no-python-downloads"><a href="#uv-self-version--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-self-version--offline"><a href="#uv-self-version--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-self-version--output-format"><a href="#uv-self-version--output-format"><code>--output-format</code></a> <i>output-format</i></dt><dt id="uv-self-version--project"><a href="#uv-self-version--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-self-version--quiet"><a href="#uv-self-version--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-self-version--short"><a href="#uv-self-version--short"><code>--short</code></a></dt><dd><p>버전만 출력합니다.</p>
</dd><dt id="uv-self-version--system-certs"><a href="#uv-self-version--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-self-version--tls-ca-store"><a href="#uv-self-version--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-self-version--verbose"><a href="#uv-self-version--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

## uv generate-shell-completion

셸 자동 완성을 생성합니다.

<h3 class="cli-reference">사용법</h3>

```
uv generate-shell-completion [OPTIONS] <SHELL>
```

<h3 class="cli-reference">인수</h3>

<dl class="cli-reference"><dt id="uv-generate-shell-completion--shell"><a href="#uv-generate-shell-completion--shell"><code>SHELL</code></a></dt><dd><p>자동 완성 스크립트를 생성할 셸입니다.</p>
</dd></dl>

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-generate-shell-completion--allow-insecure-host"><a href="#uv-generate-shell-completion--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-generate-shell-completion--directory"><a href="#uv-generate-shell-completion--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-generate-shell-completion--managed-python"><a href="#uv-generate-shell-completion--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-generate-shell-completion--no-managed-python"><a href="#uv-generate-shell-completion--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-generate-shell-completion--project"><a href="#uv-generate-shell-completion--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-generate-shell-completion--system-certs"><a href="#uv-generate-shell-completion--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-generate-shell-completion--tls-ca-store"><a href="#uv-generate-shell-completion--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd></dl>

## uv help

명령의 문서를 표시합니다.

<h3 class="cli-reference">사용법</h3>

```
uv help [OPTIONS] [COMMAND]...
```

<h3 class="cli-reference">인수</h3>

<dl class="cli-reference"><dt id="uv-help--command"><a href="#uv-help--command"><code>COMMAND</code></a></dt></dl>

<h3 class="cli-reference">옵션</h3>

<dl class="cli-reference"><dt id="uv-help--allow-insecure-host"><a href="#uv-help--allow-insecure-host"><code>--allow-insecure-host</code></a>, <code>--trusted-host</code> <i>allow-insecure-host</i></dt><dd><p>호스트에 대한 안전하지 않은 연결을 허용합니다.</p>
<p>여러 번 지정할 수 있습니다.</p>
<p>호스트 이름(예: <code>localhost</code>), 호스트와 포트 쌍(예: <code>localhost:8080</code>) 또는 URL(예: <code>https://localhost</code>)을 받습니다.</p>
<p>경고: 이 목록에 포함된 호스트는 시스템의 인증서 저장소로 검증되지 않습니다. <code>--allow-insecure-host</code>는 SSL 검증을 우회하여 MITM 공격에 노출될 수 있으므로, 검증된 소스를 사용하는 안전한 네트워크에서만 사용하세요.</p>
<p><code>UV_INSECURE_HOST</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-help--cache-dir"><a href="#uv-help--cache-dir"><code>--cache-dir</code></a> <i>cache-dir</i></dt><dd><p>캐시 디렉터리의 경로입니다.</p>
<p>기본값은 macOS와 Linux에서는 <code>$XDG_CACHE_HOME/uv</code> 또는 <code>$HOME/.cache/uv</code>이고, Windows에서는 <code>%LOCALAPPDATA%\uv\cache</code>입니다.</p>
<p>캐시 디렉터리의 위치를 보려면 <code>uv cache dir</code>를 실행하세요.</p>
<p><code>UV_CACHE_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-help--color"><a href="#uv-help--color"><code>--color</code></a> <i>color-choice</i></dt><dd><p>출력의 색상 사용을 제어합니다.</p>
<p>기본적으로 uv는 터미널에 쓸 때 색상 지원 여부를 자동으로 감지합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>auto</code>:  색상을 지원하는 터미널 또는 TTY로 출력할 때만 색상 출력을 활성화합니다.</li>
<li><code>always</code>:  감지된 환경과 관계없이 색상 출력을 활성화합니다.</li>
<li><code>never</code>:  색상 출력을 비활성화합니다.</li>
</ul></dd><dt id="uv-help--config-file"><a href="#uv-help--config-file"><code>--config-file</code></a> <i>config-file</i></dt><dd><p>구성에 사용할 <code>uv.toml</code> 파일의 경로입니다.</p>
<p>uv 구성은 <code>pyproject.toml</code> 파일에 포함할 수 있지만, 이 컨텍스트에서는 허용되지 않습니다.</p>
<p><code>UV_CONFIG_FILE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-help--directory"><a href="#uv-help--directory"><code>--directory</code></a> <i>directory</i></dt><dd><p>명령을 실행하기 전에 주어진 디렉터리로 변경합니다.</p>
<p>상대 경로는 주어진 디렉터리를 기준으로 해석됩니다.</p>
<p>프로젝트 루트 디렉터리만 변경하려면 <code>--project</code>를 참고하세요.</p>
<p><code>UV_WORKING_DIR</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-help--help"><a href="#uv-help--help"><code>--help</code></a>, <code>-h</code></dt><dd><p>이 명령의 간결한 도움말을 표시합니다.</p>
</dd><dt id="uv-help--managed-python"><a href="#uv-help--managed-python"><code>--managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 요구합니다 [env: UV_MANAGED_PYTHON=]</p>
<p>기본적으로 uv는 자체 관리하는 Python 버전의 사용을 선호합니다. 그러나 uv가 관리하는 Python이 설치되어 있지 않으면 시스템 Python 버전을 사용합니다. 이 옵션은 시스템 Python 버전의 사용을 비활성화합니다.</p>
</dd><dt id="uv-help--no-cache"><a href="#uv-help--no-cache"><code>--no-cache</code></a>, <code>--no-cache-dir</code>, <code>-n</code></dt><dd><p>캐시를 읽거나 쓰지 않고, 대신 작업이 진행되는 동안 임시 디렉터리를 사용합니다.</p>
<p><code>UV_NO_CACHE</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-help--no-config"><a href="#uv-help--no-config"><code>--no-config</code></a></dt><dd><p>구성 파일(<code>pyproject.toml</code>, <code>uv.toml</code>)을 검색하지 않습니다.</p>
<p>일반적으로 구성 파일은 현재 디렉터리, 상위 디렉터리 또는 사용자 구성 디렉터리에서 검색됩니다.</p>
<p><code>UV_NO_CONFIG</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-help--no-managed-python"><a href="#uv-help--no-managed-python"><code>--no-managed-python</code></a></dt><dd><p>uv가 관리하는 Python 버전의 사용을 비활성화합니다 [env: UV_NO_MANAGED_PYTHON=]</p>
<p>대신 uv는 시스템에서 적합한 Python 버전을 검색합니다.</p>
</dd><dt id="uv-help--no-pager"><a href="#uv-help--no-pager"><code>--no-pager</code></a></dt><dd><p>도움말을 출력할 때 페이저를 비활성화합니다.</p>
</dd><dt id="uv-help--no-progress"><a href="#uv-help--no-progress"><code>--no-progress</code></a></dt><dd><p>모든 진행 상황 출력을 숨깁니다 [env: UV_NO_PROGRESS=]</p>
<p>예를 들면 스피너나 진행률 표시줄입니다.</p>
</dd><dt id="uv-help--no-python-downloads"><a href="#uv-help--no-python-downloads"><code>--no-python-downloads</code></a></dt><dd><p>Python의 자동 다운로드를 비활성화합니다.</p>
</dd><dt id="uv-help--offline"><a href="#uv-help--offline"><code>--offline</code></a></dt><dd><p>네트워크 접근을 비활성화합니다 [env: UV_OFFLINE=]</p>
<p>비활성화하면 uv는 로컬에 캐시된 데이터와 로컬에서 사용할 수 있는 파일만 사용합니다.</p>
</dd><dt id="uv-help--project"><a href="#uv-help--project"><code>--project</code></a> <i>project</i></dt><dd><p>주어진 디렉터리에서 프로젝트를 검색합니다.</p>
<p>모든 <code>pyproject.toml</code>, <code>uv.toml</code>, <code>.python-version</code> 파일은 프로젝트 루트에서 디렉터리 트리를 거슬러 올라가며 검색되며, 프로젝트의 가상 환경(<code>.venv</code>)도 마찬가지입니다.</p>
<p>다른 명령줄 인수(상대 경로 등)는 현재 작업 디렉터리를 기준으로 해석됩니다.</p>
<p>작업 디렉터리를 완전히 변경하려면 <code>--directory</code>를 참고하세요.</p>
<p>이 설정은 <code>uv pip</code> 인터페이스에서 사용할 때는 효과가 없습니다.</p>
<p><code>UV_PROJECT</code> 환경 변수로도 설정할 수 있습니다.</p></dd><dt id="uv-help--quiet"><a href="#uv-help--quiet"><code>--quiet</code></a>, <code>-q</code></dt><dd><p>출력을 줄입니다.</p>
<p><code>-qq</code>처럼 이 옵션을 반복하면 uv가 표준 출력에 아무것도 쓰지 않는 무음 모드가 활성화됩니다.</p>
</dd><dt id="uv-help--system-certs"><a href="#uv-help--system-certs"><code>--system-certs</code></a></dt><dd><p>시스템 저장소에서 TLS 인증서를 로드합니다 [env: UV_SYSTEM_CERTS=]</p>
<p><code>--tls-ca-store system</code>과 동일합니다. uv에 포함된 Mozilla 루트 인증서를 사용하려면 <code>--tls-ca-store bundled</code>를 사용하세요.</p>
</dd><dt id="uv-help--tls-ca-store"><a href="#uv-help--tls-ca-store"><code>--tls-ca-store</code></a> <i>store</i></dt><dd><p>TLS에 사용할 CA 저장소를 선택합니다 [env: UV_TLS_CA_STORE=]</p>
<p>회사 프록시를 위해 조직이 설치한 인증서와 같은 시스템 저장소의 루트 인증서를 신뢰하려면 <code>system</code>을 사용하세요. macOS와 Windows에서는 이것이 기본값입니다.</p>
<p>Linux에서 uv는 기본적으로 번들로 포함된 Mozilla 루트 인증서(<code>bundled</code>)를 사용합니다. 이를 통해 시스템 CA 저장소가 없는 최소 컨테이너에서도 uv가 HTTPS 연결을 검증할 수 있습니다. 향후 릴리스에서는 Linux에서도 시스템 저장소를 선호할 예정입니다. 새 기본값을 사용해 보려면 <code>system-certs-default</code> 미리 보기 기능을 활성화하세요.</p>
<p>두 저장소를 모두 신뢰하려면 쉼표로 구분하세요(<code>--tls-ca-store system,bundled</code>). 시스템 저장소에서 제거된 루트에 대한 신뢰가 복원될 수 있으므로 이 조합은 주의해서 사용하세요.</p>
<p>이 옵션은 <code>UV_TLS_CA_STORE</code>의 목록을 대체하며 <code>UV_SYSTEM_CERTS</code>보다 우선합니다. <code>SSL_CERT_FILE</code> 또는 <code>SSL_CERT_DIR</code>로 지정한 사용자 지정 CA 인증서는 선택한 저장소를 재정의합니다.</p>
<p>가능한 값:</p>
<ul>
<li><code>system</code>:  운영 체제의 인증서 저장소입니다.</li>
<li><code>bundled</code>:  uv에 번들로 포함된 Mozilla 루트입니다.</li>
</ul></dd><dt id="uv-help--verbose"><a href="#uv-help--verbose"><code>--verbose</code></a>, <code>-v</code></dt><dd><p>상세 출력을 사용합니다.</p>
<p><code>RUST_LOG</code> 환경 변수를 사용하여 세밀한 로깅을 구성할 수 있습니다. (<a href="https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives">https://docs.rs/tracing-subscriber/latest/tracing_subscriber/filter/struct.EnvFilter.html#directives</a>)</p>
</dd></dl>

