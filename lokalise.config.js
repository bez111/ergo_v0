// The runtime merges namespaces from messages/<locale>/*.json.
// Keep filenames on Lokalise so that identical keys in different files stay distinct.
module.exports = {
  upload: {
    lang_iso: 'en',
    distinguish_by_file: true,
    replace_modified: true,
    cleanup_mode: false,
    use_automations: false,
    apply_tm: false,
    convert_placeholders: false,
    slashn_to_linebreak: false,
  },
  download: {
    format: 'json',
    original_filenames: true,
    directory_prefix: '%LANG_ISO%/',
    filter_data: ['reviewed'],
    export_empty_as: 'skip',
    placeholder_format: 'raw',
    triggers: [],
  },
};
