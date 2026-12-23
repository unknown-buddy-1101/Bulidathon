import { useState } from 'react';
import {
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  FolderKanban,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ProjectHub() {
  const {
    state,
    addProject,
    updateProject,
    deleteProject,
    addProjectTask,
    toggleProjectTask,
  } = useApp();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Web Development');
  const [status, setStatus] = useState('Planning');
  const [newTaskInputs, setNewTaskInputs] = useState({});

  const handleCreate = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    addProject({
      title: title.trim(),
      description: description.trim() || 'Student hackathon project',
      category,
      status,
      tasks: ['Define project scope & architecture'],
    });
    setTitle('');
    setDescription('');
  };

  const handleAddTask = (projectId) => {
    const val = (newTaskInputs[projectId] || '').trim();
    if (!val) return;
    addProjectTask(projectId, val);
    setNewTaskInputs((prev) => ({ ...prev, [projectId]: '' }));
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">ProjectHub</h2>
        <p className="text-sm text-slate-500">
          Manage student projects and milestones. Completing a milestone awards +50 XP once.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Create Project Form */}
        <form
          onSubmit={handleCreate}
          className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4 self-start"
        >
          <h3 className="font-semibold text-slate-900 flex items-center gap-2">
            <FolderKanban className="w-4 h-4 text-[#6D5CE8]" />
            Create Project
          </h3>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Project Title"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            required
          />
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description..."
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
            >
              <option>Web Development</option>
              <option>AI & ML</option>
              <option>Mobile App</option>
              <option>Systems / IoT</option>
            </select>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
            >
              <option>Planning</option>
              <option>In Progress</option>
              <option>Completed</option>
            </select>
          </div>
          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-xl bg-[#6D5CE8] hover:bg-[#5b4bc4] text-white text-sm font-medium flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Project</span>
          </button>
        </form>

        {/* Project Cards */}
        <div className="lg:col-span-2 space-y-5">
          {state.projects.map((proj) => {
            const done = proj.tasks.filter((t) => t.completed).length;
            const pct = proj.tasks.length
              ? Math.round((done / proj.tasks.length) * 100)
              : 0;

            return (
              <div
                key={proj.id}
                className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-violet-50 text-[#6D5CE8]">
                        {proj.category}
                      </span>
                      <select
                        value={proj.status}
                        onChange={(e) =>
                          updateProject(proj.id, { status: e.target.value })
                        }
                        className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border-none"
                      >
                        <option>Planning</option>
                        <option>In Progress</option>
                        <option>Completed</option>
                      </select>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">{proj.title}</h3>
                    <p className="text-xs text-slate-600 mt-0.5">{proj.description}</p>
                  </div>
                  <button
                    onClick={() => deleteProject(proj.id)}
                    className="p-1.5 text-slate-400 hover:text-red-500 cursor-pointer"
                    title="Delete project"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Progress */}
                <div>
                  <div className="flex justify-between text-xs text-slate-500 mb-1">
                    <span>
                      Milestones: {done}/{proj.tasks.length}
                    </span>
                    <span className="font-semibold text-slate-800">{pct}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#6D5CE8] rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                {/* Team Members (Demo) */}
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Users className="w-3.5 h-3.5" />
                  <span>Team:</span>
                  {proj.teamMembers.map((m, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium"
                    >
                      {m.name} ({m.role})
                    </span>
                  ))}
                </div>

                {/* Task List */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  {proj.tasks.map((t) => (
                    <div
                      key={t.id}
                      onClick={() => toggleProjectTask(proj.id, t.id)}
                      className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-slate-50 cursor-pointer text-sm"
                    >
                      {t.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                      <span
                        className={
                          t.completed ? 'line-through text-slate-400' : 'text-slate-800'
                        }
                      >
                        {t.title}
                      </span>
                    </div>
                  ))}
                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      value={newTaskInputs[proj.id] || ''}
                      onChange={(e) =>
                        setNewTaskInputs((prev) => ({
                          ...prev,
                          [proj.id]: e.target.value,
                        }))
                      }
                      placeholder="Add milestone..."
                      className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddTask(proj.id)}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-medium cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
