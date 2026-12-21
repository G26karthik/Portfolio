// Upstream PRs, status-tagged exactly as 29-10-26/Open Source Contributions.md.
// Stars from that file's §1 recount (2026-12-22); projects under 1K show the exact §8 count. Never write "rejected".

export type Status = 'Merged' | 'Open' | 'Closed-Unmerged';

export interface PR {
  project: string;
  stars: string;
  n: string;
  href: string;
  what: string;
  area: 'ML' | 'Data' | 'Agents' | 'Science' | 'Tooling';
  /** Highest-quality PRs: listed first; the rest sit under "Show more". */
  top?: true;
}

export const ossStats = { contributions: 106, merged: 102, credited: 4, projects: 64, stars: '557K+' };

const gh = (repo: string, n: number) => `https://github.com/${repo}/pull/${n}`;

export const merged: PR[] = [
  { project: 'PyTorch', stars: '106.2K', n: '#199953', href: gh('pytorch/pytorch', 199953), what: 'SGD rejects NaN lr, momentum and weight_decay at construction instead of silently training on NaN.', area: 'ML', top: true },
  { project: 'mem0', stars: '70.8K', n: '#3549', href: gh('mem0ai/mem0', 3549), what: 'Azure AI Search vector store for the TypeScript SDK: hybrid search, quantization, OData filters (+754 lines).', area: 'Agents', top: true },
  { project: 'Hindsight', stars: '75.7K', n: '#5092', href: gh('vectorize-io/hindsight', 5092), what: 'Fixed two silent audit-log losses: GC-able fire-and-forget tasks and writes dropped at shutdown.', area: 'Agents', top: true },
  { project: 'Ruff', stars: '52.1K', n: '#30189', href: gh('astral-sh/ruff', 30189), what: 'The B028 and UP022 autofixes no longer produce broken code when a keyword argument has a parenthesized value, such as category=(DeprecationWarning).', area: 'Tooling', top: true },
  { project: 'Ruff', stars: '52.1K', n: '#30493', href: gh('astral-sh/ruff', 30493), what: 'The B033 and RUF068 fixes no longer leave a stray parenthesis when a duplicate item is parenthesized, as in {1, (1)}.', area: 'Tooling' },
  { project: 'pandas', stars: '50.9K', n: '#62592', href: gh('pandas-dev/pandas', 62592), what: 'Regression test for a PyArrow datetime merge (GH#61926).', area: 'Data' },
  { project: 'pandas', stars: '50.9K', n: '#62591', href: gh('pandas-dev/pandas', 62591), what: 'Ruff B905 strict-zip enforcement in pandas/_config.', area: 'Data' },
  { project: 'pandas', stars: '50.9K', n: '#62600', href: gh('pandas-dev/pandas', 62600), what: '@Appender to inline docstring migration for DataFrame.items().', area: 'Data' },
  { project: 'pandas', stars: '50.9K', n: '#72049', href: gh('pandas-dev/pandas', 72049), what: 'describe_option no longer prints an empty replacement name for deprecated options that have none.', area: 'Data' },
  { project: 'libuv', stars: '27.4K', n: '#5411', href: gh('libuv/libuv', 5411), what: 'The WTF-8 decoder now rejects overlong three- and four-byte sequences, which could decode to / or a NUL inside the UTF-16 strings built for Windows paths and environment variables.', area: 'Tooling', top: true },
  { project: 'matplotlib', stars: '23.6K', n: '#30639', href: gh('matplotlib/matplotlib', 30639), what: 'Documented the TwoSlopeNorm linear colorbar workaround.', area: 'Data' },
  { project: 'Sentence Transformers', stars: '19.4K', n: '#4223', href: gh('huggingface/sentence-transformers', 4223), what: 'GISTEmbedLoss and CachedGISTEmbedLoss now gather anchors across devices, so multi-GPU training with gather_across_devices=True follows the same objective as one device on the same global batch.', area: 'ML', top: true },
  { project: 'tantivy', stars: '16.6K', n: '#3241', href: gh('quickwit-oss/tantivy', 3241), what: 'BitSet::clear now resets the cached length, so len() no longer reports the old count after a clear.', area: 'Data', top: true },
  { project: 'webpack-bundle-analyzer', stars: '12.7K', n: '#753', href: gh('webpack/webpack-bundle-analyzer', 753), what: 'A chunk with about 130,000 modules or more no longer crashes the analyzer with a call stack overflow.', area: 'Tooling', top: true },
  { project: 'webpack-bundle-analyzer', stars: '12.7K', n: '#755', href: gh('webpack/webpack-bundle-analyzer', 755), what: 'The CLI --default-sizes option now accepts brotli and zstd, as the README documents.', area: 'Tooling' },
  { project: 'webpack-bundle-analyzer', stars: '12.7K', n: '#761', href: gh('webpack/webpack-bundle-analyzer', 761), what: 'The report search froze the browser tab on a regex that can match an empty string, such as `.*` or `x?`.', area: 'Tooling' },
  { project: 'sktime', stars: '10.1K', n: '#8923', href: gh('sktime/sktime', 8923), what: 'Repaired broken pytorch-forecasting doc references in forecaster adapters.', area: 'ML' },
  { project: 'SQLFluff', stars: '10.1K', n: '#7163', href: gh('sqlfluff/sqlfluff', 7163), what: 'PostgreSQL OPERATOR(schema.operator) parser via a new QualifiedOperatorSegment (+649 lines).', area: 'Tooling', top: true },
  { project: 'hiring-agent', stars: '7.4K', n: '#133', href: gh('interviewstreet/hiring-agent', 133), what: 'Fixed a PyMuPDF memory leak that grew by hundreds of MB over ~50-PDF batches.', area: 'Agents', top: true },
  { project: 'hiring-agent', stars: '7.4K', n: '#129', href: gh('interviewstreet/hiring-agent', 129), what: 'Fixed cross-platform UTF-8 cache-write failures on Windows.', area: 'Agents' },
  { project: 'mockery', stars: '7.2K', n: '#1208', href: gh('vektra/mockery', 1208), what: 'Removed an unused import from the replace-type example in the docs.', area: 'Tooling' },
  { project: 'authlib', stars: '5.5K', n: '#974', href: gh('authlib/authlib', 974), what: 'OAuth endpoints now answer insecure-transport requests with a proper error response instead of raising.', area: 'Tooling', top: true },
  { project: 'authlib', stars: '5.5K', n: '#1049', href: gh('authlib/authlib', 1049), what: 'The device code grant now answers an unknown device code, or one issued to another client, with invalid_grant as RFC 8628 requires.', area: 'Tooling' },
  { project: 'PyTorch-Ignite', stars: '4.8K', n: '#3876', href: gh('pytorch/ignite', 3876), what: 'ReduceLROnPlateauScheduler now respects min_lr instead of decaying past it.', area: 'ML', top: true },
  { project: 'graphql-go', stars: '4.8K', n: '#828', href: gh('graph-gophers/graphql-go', 828), what: 'Block strings with an escaped triple quote no longer end early with a syntax error.', area: 'Tooling', top: true },
  { project: 'Kinto', stars: '4.4K', n: '#3823', href: gh('Kinto/kinto', 3823), what: 'Search filters now match special characters in the search value literally, on both storage backends.', area: 'Data' },
  { project: 'Kinto', stars: '4.4K', n: '#3830', href: gh('Kinto/kinto', 3830), what: 'A JSON merge patch that sets an object on a string, number or list field now replaces the value as RFC 7396 says instead of returning a 500.', area: 'Data' },
  { project: 'fortio', stars: '3.7K', n: '#1181', href: gh('fortio/fortio', 1181), what: 'Counter.RecordN no longer inflates the standard deviation when it records a value more than once.', area: 'Tooling' },
  { project: 'torchao', stars: '3.1K', n: '#5066', href: gh('pytorch/ao', 5066), what: '`quantize_affine` raised a TypeError for `zero_point=None`, which its signature allows and `dequantize_affine` accepts.', area: 'ML' },
  { project: 'NumPyro', stars: '2.8K', n: '#2364', href: gh('pyro-ppl/numpyro', 2364), what: 'Hurdle distributions over positive continuous bases now include zero in their support.', area: 'Science', top: true },
  { project: 'NumPyro', stars: '2.8K', n: '#2370', href: gh('pyro-ppl/numpyro', 2370), what: 'init_to_mean falls back to the median when a heavy-tailed prior has no finite mean.', area: 'Science' },
  { project: 'NumPyro', stars: '2.8K', n: '#2387', href: gh('pyro-ppl/numpyro', 2387), what: 'The batched multivariate guides mixed latents of different plate elements, so correlations within an element were lost. They are now grouped per element.', area: 'Science' },
  { project: 'pulldown-cmark', stars: '2.8K', n: '#1192', href: gh('pulldown-cmark/pulldown-cmark', 1192), what: 'Fixed the strikethrough wording in the superscript and subscript spec.', area: 'Tooling' },
  { project: 'QuTiP', stars: '2.1K', n: '#3049', href: gh('qutip/qutip', 3049), what: 'rand_dm / rand_herm no longer hang forever on equal eigenvalues.', area: 'Science', top: true },
  { project: 'Pyomo', stars: '2.6K', n: '#4068', href: gh('Pyomo/pyomo', 4068), what: 'import multiprocessing after pyomo.environ no longer fails where multiprocessing.Lock() is unavailable, such as AWS Lambda; Pyomo keeps its threading lock there.', area: 'Science' },
  { project: 'ORAS', stars: '2.5K', n: '#2407', href: gh('oras-project/oras', 2407), what: 'On Windows, references such as C:/tmp/layout are no longer split at the drive colon when a forward slash follows it.', area: 'Tooling' },
  { project: 'ceph-ansible', stars: '1.8K', n: '#7756', href: gh('ceph/ceph-ansible', 7756), what: 'ceph_orch_apply no longer fails with KeyError on service specs without a service_id, such as node-exporter or crash.', area: 'Tooling' },
  { project: 'pvlib', stars: '1.8K', n: '#2942', href: gh('pvlib/pvlib-python', 2942), what: 'iam.schlick_diffuse no longer returns inf and nan for a surface tilted at 180 degrees.', area: 'Science' },
  { project: 'cspell', stars: '1.7K', n: '#9519', href: gh('streetsidesoftware/cspell', 9519), what: 'Cached issues are reported at the file’s current location, so a cache copied to another folder or machine no longer prints old paths.', area: 'Tooling' },
  { project: 'cspell', stars: '1.7K', n: '#9579', href: gh('streetsidesoftware/cspell', 9579), what: 'Added a Vim file type for .vim files and .vimrc.', area: 'Tooling' },
  { project: 'cspell', stars: '1.7K', n: '#9589', href: gh('streetsidesoftware/cspell', 9589), what: 'Files such as console.log.ts are no longer taken for log files and skipped: file type patterns now match the whole name.', area: 'Tooling' },
  { project: 'voxbento', stars: '1.5K', n: '#875', href: gh('fossasia/voxbento', 875), what: 'OpenAI chunked transcription labelled its 24 kHz audio as 16 kHz, so OpenAI heard it at 2/3 speed; each provider now declares its sample rate.', area: 'ML' },
  { project: 'voxbento', stars: '1.5K', n: '#1324', href: gh('fossasia/voxbento', 1324), what: 'A live interpreter booth stays on air when the caption provider fails, instead of showing as offline to listeners.', area: 'Tooling' },
  { project: 'JSXGraph', stars: '1.5K', n: '#848', href: gh('jsxgraph/jsxgraph', 848), what: 'JXG.Math.pow(0, x) now returns Infinity for negative x instead of 0, so x^(-2) gets a pole at x = 0.', area: 'Science' },
  { project: 'JSXGraph', stars: '1.5K', n: '#849', href: gh('jsxgraph/jsxgraph', 849), what: 'JXG.Math.vecMatMult now returns one entry per column for non-square matrices instead of a short or NaN result.', area: 'Science' },
  { project: 'qdrant-client', stars: '1.4K', n: '#1674', href: gh('qdrant/qdrant-client', 1674), what: 'The server version check now uses the client’s TLS and proxy options, so a server the client can reach no longer triggers a false version warning.', area: 'Data' },
  { project: 'Fortran stdlib', stars: '1.4K', n: '#1263', href: gh('fortran-lang/stdlib', 1263), what: 'to_num no longer drops the exponent when a number has a long integer part, which gave results off by orders of magnitude.', area: 'Science' },
  { project: 'PyMC-Marketing', stars: '1.3K', n: '#3215', href: gh('pymc-labs/pymc-marketing', 3215), what: 'Fixed notebook equation rendering.', area: 'Science' },
  { project: 'PyMC-Marketing', stars: '1.3K', n: '#3206', href: gh('pymc-labs/pymc-marketing', 3206), what: 'Fixed extend_dataset.', area: 'Science' },
  { project: 'PyMC-Marketing', stars: '1.3K', n: '#3334', href: gh('pymc-labs/pymc-marketing', 3334), what: 'Silenced a sphinx-design 0.8 deprecation warning that was failing the docs build.', area: 'Science' },
  { project: 'Phobos (D standard library)', stars: '1.3K', n: '#11149', href: gh('dlang/phobos', 11149), what: 'BigInt to float and double conversion was wrong at 64-bit word boundaries and overflowed to infinity two binades early.', area: 'Tooling', top: true },
  { project: 'Phobos (D standard library)', stars: '1.3K', n: '#11155', href: gh('dlang/phobos', 11155), what: 'integer / BigInt no longer gives wrong results when either operand is negative.', area: 'Tooling' },
  { project: 'Phobos (D standard library)', stars: '1.3K', n: '#11165', href: gh('dlang/phobos', 11165), what: 'BigInt raised to a negative exponent no longer returns a negative zero.', area: 'Tooling' },
  { project: 'Phobos (D standard library)', stars: '1.3K', n: '#11172', href: gh('dlang/phobos', 11172), what: 'Subtracting a ulong from a BigInt no longer leaves a result that prints as 1 but compares unequal to 1.', area: 'Tooling' },
  { project: 'Phobos (D standard library)', stars: '1.3K', n: '#11192', href: gh('dlang/phobos', 11192), what: 'BigInt `&` and `^` dropped the carry of a negative result and returned wrong values.', area: 'Tooling' },
  { project: 'Phobos (D standard library)', stars: '1.3K', n: '#11196', href: gh('dlang/phobos', 11196), what: 'Compile-time regexes hit a range violation or crashed on long input because the backtracking stack kept shrinking.', area: 'Tooling' },
  { project: 'Phobos (D standard library)', stars: '1.3K', n: '#11206', href: gh('dlang/phobos', 11206), what: 'Multiline `^` and `$` in std.regex missed or misplaced matches at line breaks.', area: 'Tooling' },
  { project: 'IETF Datatracker', stars: '1.1K', n: '#12011', href: gh('ietf-tools/datatracker', 12011), what: 'Removed three duplicate keys from the document state help mapping.', area: 'Tooling' },
  { project: 'Open Cluster Management', stars: '1.2K', n: '#1863', href: gh('open-cluster-management-io/ocm', 1863), what: 'For some percentages, decision groups are no longer one cluster too large: 7% of 100 clusters now gives groups of 7, not 8.', area: 'Tooling' },
  { project: 'OWASP pytm', stars: '1.2K', n: '#390', href: gh('OWASP/pytm', 390), what: '--stale_days no longer warns a day early: the age is compared before it is rounded.', area: 'Tooling' },
  { project: 'OWASP pytm', stars: '1.2K', n: '#393', href: gh('OWASP/pytm', 393), what: 'With ignoreUnused, a nested boundary is drawn inside its parent in the data-flow diagram again.', area: 'Tooling' },
  { project: 'NetworKit', stars: '890', n: '#1564', href: gh('networkit/networkit', 1564), what: 'SpectralColoring no longer raises IndexError on small graphs such as K2 and C4.', area: 'Science', top: true },
  { project: 'NetworKit', stars: '890', n: '#1572', href: gh('networkit/networkit', 1572), what: 'overview() no longer raises on an empty graph (ZeroDivisionError undirected, ValueError directed); it prints zeros.', area: 'Science' },
  { project: 'NetworKit', stars: '890', n: '#1586', href: gh('networkit/networkit', 1586), what: 'Profile.create no longer raises UnboundLocalError when the config enables only partition measures.', area: 'Science' },
  { project: 'NetworKit', stars: '890', n: '#1604', href: gh('networkit/networkit', 1604), what: 'laplacianEigenvector and adjacencyEigenvector now honour the requested index instead of returning the largest eigenpair for every index by default.', area: 'Science' },
  { project: 'Doctrine MongoDB ODM', stars: '1.1K', n: '#3099', href: gh('doctrine/mongodb-odm', 3099), what: 'Documented MongoDB text indexes: attribute and XML mapping, the weights, default_language and language_override options, and when schema update recreates the index.', area: 'Data' },
  { project: 'Doctrine MongoDB ODM', stars: '1.1K', n: '#3104', href: gh('doctrine/mongodb-odm', 3104), what: 'Schema updates no longer rebuild a collation index on every run: only the mapped collation fields are compared.', area: 'Data', top: true },
  { project: 'sbi', stars: '904', n: '#2078', href: gh('sbi-dev/sbi', 2078), what: 'Sinkhorn solver behind wasserstein_2_squared now stops on marginal error and warns when unconverged.', area: 'Science' },
  { project: 'sbi', stars: '904', n: '#2079', href: gh('sbi-dev/sbi', 2079), what: 'MixtureDensityEstimator.log_prob was off by (D−1)·log(std) under structured z-scoring.', area: 'Science', top: true },
  { project: 'sbi', stars: '904', n: '#2157', href: gh('sbi-dev/sbi', 2157), what: 'The MMD misspecification test no longer returns p = 1.0 when there are as many observations as max_samples; the maintainer added further fixes on top before merging.', area: 'Science' },
  { project: 'sbi', stars: '904', n: '#2171', href: gh('sbi-dev/sbi', 2171), what: 'Structured z-scoring now takes the per-sample std over the whole event; for single-channel image data it was NaN, so building the network failed.', area: 'Science' },
  { project: 'brozzler', stars: '830', n: '#500', href: gh('internetarchive/brozzler', 500), what: 'Sites whose warcprox_meta has no metadata block no longer crash page crawls with a KeyError.', area: 'Tooling' },
  { project: 'Valkey GLIDE', stars: '816', n: '#7611', href: gh('valkey-io/valkey-glide', 7611), what: 'A timeout watchdog test no longer depends on how quickly the operating system schedules it.', area: 'Tooling' },
  { project: 'pymavlink', stars: '757', n: '#1331', href: gh('ArduPilot/pymavlink', 1331), what: 'The ROLL_90_PITCH_68_YAW_293 rotation now matches the matrix the ArduPilot autopilot uses; it was 23.3 degrees off.', area: 'Science' },
  { project: 'Sentient', stars: '757', n: '#553', href: gh('existence-master/Sentient', 553), what: 'A claimed memory save in a memory-off turn no longer triggers the stored-memory check.', area: 'Agents' },
  { project: 'bandersnatch', stars: '563', n: '#2402', href: gh('pypa/bandersnatch', 2402), what: 'The prerelease filter now matches projects whose PyPI name is not canonical, such as Django.', area: 'Tooling' },
  { project: 'Charon', stars: '563', n: '#1597', href: gh('AeneasVerif/charon', 1597), what: 'Fixed --dest-file and --dest-dir being resolved against the manifest directory instead of the working directory under charon cargo.', area: 'Tooling' },
  { project: 'skpro', stars: '346', n: '#1230', href: gh('sktime/skpro', 1230), what: 'TDistribution energy now uses closed forms: infinite where the mean does not exist, and correct for small scale.', area: 'ML' },
  { project: 'OpenWISP netjsonconfig', stars: '416', n: '#430', href: gh('openwisp/netjsonconfig', 430), what: 'Europe/Kyiv and Asia/Qostanay no longer fail validation in some Python processes: two timezone entries were sets instead of tuples.', area: 'Tooling' },
  { project: 'gammapy', stars: '297', n: '#7014', href: gh('gammapy/gammapy', 7014), what: 'Fixed the normalisation of the point-to-point excess variance in compute_fpp: it was missing the factor 2 of the paper it cites.', area: 'Science' },
  { project: 'toqito', stars: '298', n: '#1989', href: gh('vprusso/toqito', 1989), what: 'kraus_to_choi misread wrapped completely-positive Kraus lists.', area: 'Science' },
  { project: 'toqito', stars: '298', n: '#2046', href: gh('vprusso/toqito', 2046), what: 'is_trace_preserving accepts wrapped Kraus forms, so is_quantum_channel no longer returns False for valid channels given that way.', area: 'Science' },
  { project: 'toqito', stars: '298', n: '#2074', href: gh('vprusso/toqito', 2074), what: '`is_extremal` and `is_unitary` gave different answers for the Kraus and Choi forms of the same channel when the Kraus list held zero or repeated operators.', area: 'Science' },
  { project: 'TARDIS', stars: '252', n: '#3837', href: gh('tardis-sn/tardis', 3837), what: 'roman_to_int now rejects strings it can only partly parse, so a species such as "Si VX" is no longer read as Si V.', area: 'Science' },
  { project: 'openfoodfacts-dart', stars: '235', n: '#1310', href: gh('openfoodfacts/openfoodfacts-dart', 1310), what: 'The barcode validator no longer accepts non-digit characters as an EAN.', area: 'Tooling' },
  { project: 'openfoodfacts-dart', stars: '235', n: '#1313', href: gh('openfoodfacts/openfoodfacts-dart', 1313), what: 'The default query version 3.5 had a null schemaVersion; it now maps to 1003, as the server documents.', area: 'Tooling' },
  { project: 'PreliZ', stars: '177', n: '#737', href: gh('arviz-devs/preliz', 737), what: 'Censored distributions now report the correct skewness, kurtosis and discrete entropy.', area: 'Science' },
  { project: 'fortitude', stars: '227', n: '#805', href: gh('PlasmaFAIR/fortitude', 805), what: 'Autofixes that split a Fortran declaration now keep its kind and length instead of silently turning real(8) arrays into default real.', area: 'Tooling' },
  { project: 'astroplan', stars: '227', n: '#672', href: gh('astropy/astroplan', 672), what: 'next_secondary_eclipse_time now accounts for eccentric orbits and agrees with in_secondary_eclipse.', area: 'Science' },
  { project: 'libunftp', stars: '221', n: '#607', href: gh('Cloudinvoke/libunftp', 607), what: 'A command with an unparsable parameter now gets a 501 reply and keeps the control connection open, instead of the server closing it.', area: 'Tooling' },
  { project: 'SPDX tools-golang', stars: '171', n: '#313', href: gh('spdx/tools-golang', 313), what: 'The tag-value reader now accepts files with lone carriage-return line breaks, closing an issue open since 2023.', area: 'Tooling' },
  { project: 'QuTiP-QIP', stars: '157', n: '#427', href: gh('qutip/qutip-qip', 427), what: 'Processor.run_state no longer mutates the caller’s collapse operators.', area: 'Science' },
  { project: 'QuTiP-QIP', stars: '157', n: '#444', href: gh('qutip/qutip-qip', 444), what: 'RelaxationNoise no longer raises ZeroDivisionError at the valid limit t2 = 2 * t1.', area: 'Science' },
  { project: 'PyMC-Extras', stars: '145', n: '#802', href: gh('pymc-devs/pymc-extras', 802), what: 'Deterministic Windows parallel-pathfinder test.', area: 'Science' },
  { project: 'Phoenix', stars: '91', n: '#1060', href: gh('HSF/phoenix', 1060), what: '"Extend to radius" on tracks now ends on the requested radius instead of one step short.', area: 'Science' },
  { project: 'Phoenix', stars: '91', n: '#1073', href: gh('HSF/phoenix', 1073), what: 'Straight tracks with zero q/p are now drawn as straight lines instead of collapsing to a point or being dropped.', area: 'Science' },
  { project: 'ScyllaDB python-driver', stars: '82', n: '#1157', href: gh('scylladb/python-driver', 1157), what: 'VectorType now reports vector as its typename.', area: 'Data' },
  { project: 'ScyllaDB python-driver', stars: '82', n: '#1250', href: gh('scylladb/python-driver', 1250), what: 'Decimal parameters in simple statements keep every digit instead of being rounded through float.', area: 'Data' },
  { project: 'Ceph CSI Operator', stars: '70', n: '#694', href: gh('ceph/ceph-csi-operator', 694), what: 'Mount options are now written in a fixed order, so the same spec always gives the same driver arguments.', area: 'Tooling' },
  { project: 'naija-nutri-hub', stars: '23', n: '#52', href: gh('mlsanigeria/naija-nutri-hub', 52), what: 'Secure OTP email verification on signup, with rollback on failure.', area: 'Tooling' },
  { project: 'ArviZ-Stats', stars: '21', n: '#528', href: gh('arviz-devs/arviz-stats', 528), what: 'histogram gave boolean and unsigned-integer data fractional, mostly empty bins; it now bins them as integers.', area: 'Science' },
  { project: 'ArviZ-Stats', stars: '21', n: '#505', href: gh('arviz-devs/arviz-stats', 505), what: 'histogram put the two largest integer values in one bin; 0/1 data got a single bin.', area: 'Science' },
];

/** Merged PRs with the highest-quality ones first (order inside each group is unchanged). */
export const ranked: PR[] = [...merged.filter((p) => p.top), ...merged.filter((p) => !p.top)];

/** Credit without a merge. Safe phrasing only: the maintainer landed the fix. */
export const credited = [
  { project: 'Langfuse', status: 'Closed-Unmerged' as Status, text: 'Diagnosed a prompt-cache key collision (version 3 and label "3" shared one Redis key). Maintainers landed the fix as #15040, crediting my PR #14789.', href: gh('langfuse/langfuse', 14789) },
  { project: 'PyTensor', status: 'Closed-Unmerged' as Status, text: 'Found a numba Cholesky compile failure on read-only inputs. The maintainer landed the fix in #2558 with me as co-author (my PR #2548).', href: 'https://github.com/pymc-devs/pytensor/pull/2548' },
  { project: 'PyMC', status: 'Closed-Unmerged' as Status, text: 'Found wrong ExGaussian and SkewStudentT means. The maintainer landed the fix with me as co-author (my PR #8515).', href: 'https://github.com/pymc-devs/pymc/pull/8515' },
  { project: 'libunftp', status: 'Commit applied', text: 'Wrote a command-line length limit. The maintainer applied my commit and released it in libunftp 0.25.0.', href: 'https://github.com/Cloudinvoke/libunftp/commit/90c7c035' },
];

/** Langfuse security recognition: a separate story from the cache fix. */
export const hallOfFame = {
  text: 'Listed in the Langfuse Responsible Disclosure Hall of Fame (Jul 2026) for a responsibly disclosed project-role update issue.',
  href: 'https://langfuse.com/security/responsible-disclosure#hall-of-fame',
};

/** Kinto security advisory credit: separate from the merged Kinto PRs and not counted in ossStats. */
export const advisory = {
  text: 'Credited as reporter of GHSA-j22j-w4x4-3f6x, a high-severity advisory in Kinto (published 2026-11-23; patched in 26.6.0).',
  href: 'https://github.com/Kinto/kinto/security/advisories/GHSA-j22j-w4x4-3f6x',
};
